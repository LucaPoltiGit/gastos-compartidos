import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { requireLinkedProject } from './linked-project.mjs'

const OUTPUT = 'src/infrastructure/supabase/database.types.ts'

requireLinkedProject()
const result = spawnSync('npx supabase gen types typescript --linked --schema public', {
  shell: true,
  encoding: 'utf8',
  stdio: ['inherit', 'pipe', 'inherit'],
})

if (result.status !== 0 || !result.stdout.includes('export type Database')) {
  console.error('No se pudieron generar los tipos. El archivo anterior queda como estaba.')
  process.exit(1)
}
writeFileSync(OUTPUT, result.stdout)
console.log(`Tipos actualizados en ${OUTPUT}`)
