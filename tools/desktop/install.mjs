// Copia la app a la carpeta del usuario y crea el acceso directo. Nunca toca "datos" ni "copias".
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { INSTALLED_APP, HOME, ORIGIN, PROJECT } from './paths.mjs'

const PARTS = [
  'dist-desktop', 'supabase/migrations', 'tools/desktop/copies.mjs', 'tools/desktop/database.mjs', 'tools/desktop/paths.mjs',
  'tools/desktop/server.mjs', 'tools/desktop/start.mjs', 'tools/local-backend/auth.mjs', 'tools/local-backend/bootstrap.sql',
  'tools/local-backend/database.mjs', 'tools/local-backend/realtime.mjs', 'tools/local-backend/rest.mjs', 'tools/local-backend/node_modules',
]
const ICON = path.join(HOME, 'icono.ico')

async function isRunning() {
  try {
    return (await fetch(`${ORIGIN}/local/ping`)).ok
  } catch {
    // Nadie responde: la app está cerrada.
    return false
  }
}

/** Un .ico puede llevar un PNG adentro: solo le falta el encabezado. */
function writeIcon() {
  const png = readFileSync(path.join(PROJECT, 'public/pwa-192x192.png'))
  const header = Buffer.alloc(22)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  header.writeUInt8(192, 6)
  header.writeUInt8(192, 7)
  header.writeUInt16LE(1, 10)
  header.writeUInt16LE(32, 12)
  header.writeUInt32LE(png.length, 14)
  header.writeUInt32LE(header.length, 18)
  writeFileSync(ICON, Buffer.concat([header, png]))
}

function createShortcut() {
  const script = `
    $link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Nuestra plata (PC).lnk'))
    $link.TargetPath = "$env:SystemRoot\\System32\\conhost.exe"
    $link.Arguments = '--headless "' + $env:NP_NODE + '" "' + $env:NP_START + '"'
    $link.WorkingDirectory = $env:NP_HOME
    $link.IconLocation = $env:NP_ICON
    $link.Description = 'Gastos guardados solo en esta PC'
    $link.Save()
    $link.FullName`
  const env = { ...process.env, NP_NODE: process.execPath, NP_START: path.join(INSTALLED_APP, 'tools/desktop/start.mjs'), NP_HOME: HOME, NP_ICON: ICON }
  return execFileSync('powershell.exe', ['-NoProfile', '-Command', script], { env, encoding: 'utf8' }).trim()
}

if (await isRunning()) {
  console.error('La app de escritorio está abierta. Cerrala y volvé a correr npm run desktop:install.')
  process.exit(1)
}
if (!existsSync(path.join(PROJECT, 'tools/local-backend/node_modules'))) {
  console.error('Falta instalar la base local. Corré: npm --prefix tools/local-backend install')
  process.exit(1)
}
mkdirSync(HOME, { recursive: true })
rmSync(INSTALLED_APP, { recursive: true, force: true })
for (const part of PARTS) cpSync(path.join(PROJECT, part), path.join(INSTALLED_APP, part), { recursive: true })
writeIcon()
console.log(`Acceso directo: ${createShortcut()}`)
console.log(`Los datos quedan en ${HOME}`)
