import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { request as rawRequest } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { openLocalDatabase } from '../database.mjs'
import { createLocalServer } from '../server.mjs'

const PORT = 54499
const origin = `http://localhost:${PORT}`
const folder = mkdtempSync(path.join(tmpdir(), 'nuestra-plata-'))
const webDir = path.join(folder, 'web')
const copiesDir = path.join(folder, 'copias')
mkdirSync(webDir)
writeFileSync(path.join(webDir, 'index.html'), 'APP')
writeFileSync(path.join(folder, 'secreto.txt'), 'SECRETO')
const { db } = await openLocalDatabase()
const server = createLocalServer({ db, webDir, copiesDir, origin }).listen(PORT, 'localhost')
await once(server, 'listening')
after(async () => {
  server.closeAllConnections()
  server.close()
  await db.close()
  rmSync(folder, { recursive: true, force: true })
})

const post = (pathname, body, headers = {}) =>
  fetch(origin + pathname, { method: 'POST', body: JSON.stringify(body), headers })

/** fetch no deja falsear Host ni mandar ".." sin resolver. */
const raw = (pathname, headers = {}) => new Promise((resolve, reject) => {
  rawRequest({ host: 'localhost', port: PORT, path: pathname, headers }, async (response) => {
    let text = ''
    for await (const chunk of response) text += chunk
    resolve({ status: response.statusCode, text })
  }).on('error', reject).end()
})

test('otra página web no puede leer ni escribir', async () => {
  const other = { origin: 'https://otra.example' }
  assert.equal((await raw('/rest/v1/categories', other)).status, 403)
  assert.equal((await raw('/rest/v1/categories', { host: 'otra.example' })).status, 403)
  assert.equal((await post('/local/import', {}, other)).status, 403)
  assert.equal((await fetch(`${origin}/rest/v1/categories`)).headers.get('access-control-allow-origin'), null)
})

test('entra sin contraseña y ve su hogar', async () => {
  const session = await (await post('/auth/v1/token?grant_type=password', { email: 'x', password: 'y' })).json()
  assert.ok(session.access_token)
  assert.equal((await (await fetch(`${origin}/rest/v1/household_members`)).json()).length, 2)
})

test('las rutas de la app abren y no se sale de su carpeta', async () => {
  assert.equal((await raw('/movimientos')).text, 'APP')
  for (const attempt of ['/../secreto.txt', '/%2e%2e/secreto.txt', '/..%5csecreto.txt']) {
    assert.doesNotMatch((await raw(attempt)).text, /SECRETO/)
  }
})

test('importar pisa todo y antes guarda lo que había', async () => {
  const data = await (await post('/rest/v1/rpc/export_backup', {})).json()
  data.households[0].name = 'Importada'
  const response = await post('/local/import', { data, exportedAt: '2026-12-28T12:00:00.000Z' })
  assert.equal(response.status, 200)
  assert.equal((await (await fetch(`${origin}/rest/v1/households`)).json())[0].name, 'Importada')
  assert.equal(readdirSync(copiesDir).length, 1)
  const bad = await post('/local/import', { data: { transactions: [] }, exportedAt: '2026-12-28T12:00:00.000Z' })
  assert.equal((await bad.json()).message, 'FILE_NOT_FULL')
})
