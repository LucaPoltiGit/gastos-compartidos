// Avisa a las pestañas conectadas que algo cambió, con el mismo protocolo que Supabase Realtime.
import { WebSocketServer } from 'ws'

function decode(raw) {
  const message = JSON.parse(raw.toString())
  if (!Array.isArray(message)) return { ...message, isArray: false }
  const [join_ref, ref, topic, event, payload] = message
  return { join_ref, ref, topic, event, payload, isArray: true }
}

function encode({ join_ref = null, ref = null, topic, event, payload, isArray }) {
  return JSON.stringify(isArray ? [join_ref, ref, topic, event, payload] : { join_ref, ref, topic, event, payload })
}

function reply(socket, message) {
  const changes = message.payload?.config?.postgres_changes ?? []
  const response = message.event === 'phx_join'
    ? { postgres_changes: changes.map((change, index) => ({ ...change, id: index + 1 })) }
    : {}
  socket.send(encode({ ...message, event: 'phx_reply', payload: { status: 'ok', response } }))
  if (message.event !== 'phx_join') return
  socket.subscription = { topic: message.topic, isArray: message.isArray, ids: changes.map((_, i) => i + 1) }
  const ready = { channel: message.topic, extension: 'postgres_changes', message: 'Subscribed to PostgreSQL', status: 'ok' }
  socket.send(encode({ topic: message.topic, isArray: message.isArray, event: 'system', payload: ready }))
}

export function startRealtime(server, options = {}) {
  const sockets = new WebSocketServer({ ...options, server })
  sockets.on('connection', (socket) => {
    socket.on('message', (raw, isBinary) => {
      if (!isBinary) reply(socket, decode(raw))
    })
  })
  return function broadcast(table) {
    for (const socket of sockets.clients) {
      if (!socket.subscription) continue
      const { topic, isArray, ids } = socket.subscription
      const data = {
        schema: 'public', table, type: 'UPDATE', commit_timestamp: new Date().toISOString(),
        columns: [], record: {}, old_record: {}, errors: null,
      }
      socket.send(encode({ topic, isArray, event: 'postgres_changes', payload: { ids, data } }))
    }
  }
}
