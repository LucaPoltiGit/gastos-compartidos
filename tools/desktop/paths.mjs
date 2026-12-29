import { homedir } from 'node:os'
import path from 'node:path'

export const PROJECT = path.resolve(import.meta.dirname, '../..')
/** Fuera del proyecto: borrar o mover el código no toca los datos. */
export const HOME = process.env.NUESTRA_PLATA_DIR ?? path.join(homedir(), 'NuestraPlata')
export const DATA = path.join(HOME, 'datos')
export const COPIES = path.join(HOME, 'copias')
export const WINDOW_PROFILE = path.join(HOME, 'ventana')
export const LOG = path.join(HOME, 'error.txt')
export const INSTALLED_APP = path.join(HOME, 'app')

/** Fijo: tiene que coincidir con VITE_SUPABASE_URL de .env.desktop. */
export const PORT = 54400
export const ORIGIN = `http://localhost:${PORT}`
