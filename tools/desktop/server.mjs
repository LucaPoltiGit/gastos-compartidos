// Sirve la app y su base en un solo lugar, solo para la ventana de esta PC.
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { handleAuth } from '../local-backend/auth.mjs'
import { startRealtime } from '../local-backend/realtime.mjs'
import { handleRest } from '../local-backend/rest.mjs'
import { replaceWithCopy, saveSafetyCopy } from './copies.mjs'
import { readOwner } from './database.mjs'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
}
const JSON_HEADERS = { 'content-type': 'application/json', 'cache-control': 'no-store' }

async function readBody(request) {
  const chunks = []
  for await (const chunk of request) chunks.push(chunk)
  const text = Buffer.concat(chunks).toString()
  return text ? JSON.parse(text) : undefined
}

/** Sin esto, cualquier página abierta en el navegador podría leer o cambiar los datos. */
const isOwnWindow = ({ headers }, origin) =>
  headers.host === new URL(origin).host && (headers.origin === undefined || headers.origin === origin)

function sendFile(response, webDir, pathname) {
  const wanted = path.join(webDir, path.normalize(decodeURIComponent(pathname)))
  const isAsset = wanted.startsWith(webDir + path.sep) && path.extname(wanted) !== '' && existsSync(wanted)
  const file = isAsset ? wanted : path.join(webDir, 'index.html')
  const headers = { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache', 'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff' }
  response.writeHead(200, headers).end(readFileSync(file))
}

/** Siempre entra la persona dueña de esta base, sin mirar correo ni contraseña. */
async function signInOwner(db, call) {
  const userId = await readOwner(db)
  const url = new URL(call.url)
  if (url.searchParams.has('grant_type')) url.searchParams.set('grant_type', 'refresh_token')
  return handleAuth(db, { ...call, url, userId, body: { refresh_token: userId } })
}

async function importCopy(db, copiesDir, body) {
  try {
    await saveSafetyCopy(db, copiesDir)
    await replaceWithCopy(db, body)
    return { status: 200, body: '{}' }
  } catch (error) {
    return { status: 400, body: JSON.stringify({ message: error.message, code: error.code }) }
  }
}

export function createLocalServer({ db, webDir, copiesDir, origin }) {
  let broadcast = () => {}

  async function handleData(request, url) {
    const call = { method: request.method, url, headers: request.headers, body: await readBody(request) }
    if (url.pathname.startsWith('/auth/')) return signInOwner(db, call)
    const result = url.pathname === '/local/import' && request.method === 'POST'
      ? await importCopy(db, copiesDir, call.body)
      : await handleRest(db, { ...call, userId: await readOwner(db) })
    if (request.method !== 'GET' && result.status < 300) broadcast('transactions')
    return result
  }

  const server = createServer(async (request, response) => {
    if (!isOwnWindow(request, origin)) return response.writeHead(403).end()
    try {
      const url = new URL(request.url, origin)
      if (url.pathname === '/local/ping') return response.writeHead(200, JSON_HEADERS).end('"nuestra-plata"')
      if (!/^\/(auth|rest|local)\//.test(url.pathname)) return sendFile(response, webDir, url.pathname)
      const result = await handleData(request, url)
      response.writeHead(result.status, JSON_HEADERS).end(result.body)
    } catch (error) {
      response.writeHead(500, JSON_HEADERS).end(JSON.stringify({ message: error.message }))
    }
  })
  broadcast = startRealtime(server, { verifyClient: ({ req }) => isOwnWindow(req, origin) })
  return server
}
