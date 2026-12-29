import { createServer } from 'node:http'
import path from 'node:path'
import { handleAuth, readUserId } from './auth.mjs'
import { openDatabase } from './database.mjs'
import { startRealtime } from './realtime.mjs'
import { handleRest } from './rest.mjs'

const PORT = Number(process.env.PORT ?? 54321)
const DATA_DIR = process.env.IN_MEMORY ? undefined : path.join(import.meta.dirname, '.data')
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*, authorization, apikey, content-type, prefer, x-client-info, accept-profile, content-profile',
  'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
}

async function readBody(request) {
  const chunks = []
  for await (const chunk of request) chunks.push(chunk)
  const text = Buffer.concat(chunks).toString()
  return text ? JSON.parse(text) : undefined
}

const db = await openDatabase(DATA_DIR)
let broadcast = () => {}

const server = createServer(async (request, response) => {
  if (request.method === 'OPTIONS') return response.writeHead(204, CORS).end()
  try {
    const url = new URL(request.url, `http://localhost:${PORT}`)
    const call = { method: request.method, url, headers: request.headers, body: await readBody(request), userId: readUserId(request.headers) }
    const isAuth = url.pathname.startsWith('/auth/')
    const result = isAuth ? await handleAuth(db, call) : await handleRest(db, call)
    if (!isAuth && request.method !== 'GET' && result.status < 300) broadcast('transactions')
    response.writeHead(result.status, { ...CORS, 'content-type': 'application/json' }).end(result.body)
  } catch (error) {
    response.writeHead(500, CORS).end(JSON.stringify({ message: error.message }))
  }
})

broadcast = startRealtime(server)
// Solo localhost: los tokens no están firmados y no debe quedar expuesto en la red.
server.listen(PORT, 'localhost', () => {
  console.log(`Base local lista en http://localhost:${PORT}`)
  console.log('Usuarios: luca@local.test, pareja@local.test y ajeno@local.test. Contraseña: prueba123')
})
