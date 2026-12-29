import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { requireLinkedProject } from './linked-project.mjs'

const projectRef = requireLinkedProject()
console.log(`\nLas migraciones se van a aplicar en el proyecto: ${projectRef}`)
console.log(`Panel: https://supabase.com/dashboard/project/${projectRef}\n`)

const prompt = createInterface({ input: process.stdin, output: process.stdout })
const answer = await prompt.question('Escribí el ID del proyecto para confirmar: ')
prompt.close()

if (answer.trim() !== projectRef) {
  console.log('No coincide. No se aplicó nada.')
  process.exit(1)
}

const result = spawnSync('npx supabase db push', { stdio: 'inherit', shell: true })
process.exit(result.status ?? 1)
