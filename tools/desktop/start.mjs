// Abre la app de escritorio: levanta la base, muestra la ventana y cierra todo al salir.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { openLocalDatabase } from './database.mjs'
import { COPIES, DATA, HOME, LOG, ORIGIN, PORT, PROJECT, WINDOW_PROFILE } from './paths.mjs'
import { createLocalServer } from './server.mjs'

const BROWSERS = [
  [process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe'],
  [process.env['ProgramFiles(x86)'], 'Google/Chrome/Application/chrome.exe'],
  [process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe'],
  [process.env.ProgramFiles, 'Microsoft/Edge/Application/msedge.exe'],
].filter(([base]) => base).map(([base, file]) => path.join(base, file))

/** Con un perfil propio, el proceso dura lo mismo que la ventana: así se sabe cuándo cerrar. */
function openWindow(pathname) {
  const browser = BROWSERS.find((file) => existsSync(file))
  if (!browser) throw new Error('Hace falta Google Chrome o Microsoft Edge para abrir la app.')
  return spawn(browser, [
    `--app=${ORIGIN}${pathname}`, `--user-data-dir=${WINDOW_PROFILE}`, '--window-size=1280,860',
    '--no-first-run', '--no-default-browser-check', '--disable-background-mode', '--disable-sync',
  ], { stdio: 'ignore' })
}

async function isAlreadyOpen() {
  try {
    const response = await fetch(`${ORIGIN}/local/ping`)
    return await response.text() === '"nuestra-plata"'
  } catch {
    // Nadie responde en ese puerto: es lo normal al abrir.
    return false
  }
}

async function start() {
  mkdirSync(HOME, { recursive: true })
  // Dos procesos sobre la misma base la romperían: la segunda vez solo se muestra otra ventana.
  if (await isAlreadyOpen()) return void openWindow('/').unref()
  const { db, isNew } = await openLocalDatabase(DATA)
  const server = createLocalServer({ db, webDir: path.join(PROJECT, 'dist-desktop'), copiesDir: COPIES, origin: ORIGIN })
  server.listen(PORT, 'localhost')
  await once(server, 'listening')
  if (process.env.NO_WINDOW) return
  await once(openWindow(isNew ? '/copia' : '/'), 'exit')
  await db.close()
  process.exit(0)
}

start().catch((error) => {
  const hint = error.code === 'EADDRINUSE' ? `Otro programa está usando el puerto ${PORT}. Cerralo o reiniciá la PC.` : error.message
  writeFileSync(LOG, `No se pudo abrir Nuestra plata.\r\n\r\n${hint}\r\n\r\nTus datos siguen en ${DATA}\r\n\r\n${error.stack}`)
  // El acceso directo no muestra consola: sin esto, parecería que no pasó nada.
  spawn('notepad.exe', [LOG], { detached: true, stdio: 'ignore' }).unref()
  process.exitCode = 1
  setTimeout(() => process.exit(1), 500)
})
