import { existsSync, readFileSync } from 'node:fs'

const REF_FILE = 'supabase/.temp/project-ref'

export function requireLinkedProject() {
  if (existsSync(REF_FILE)) return readFileSync(REF_FILE, 'utf8').trim()
  console.error('No hay un proyecto vinculado. Corré: npx supabase login && npx supabase link --project-ref ID_DEL_PROYECTO')
  process.exit(1)
}
