import { env } from '@/shared/config/env'
import { toAppError } from '../supabase/toAppError'
import { z } from 'zod'

const errorSchema = z.object({ message: z.string(), code: z.string().optional() })

async function send(body: string): Promise<Response> {
  try {
    return await fetch(`${env?.supabaseUrl ?? ''}/local/import`, { method: 'POST', body })
  } catch (cause) {
    throw toAppError({ message: cause instanceof Error ? cause.message : 'network' })
  }
}

/** Solo existe en la versión de escritorio: reemplaza toda la base por la copia. */
export async function importCopy(copy: { data: unknown; exportedAt: string }): Promise<void> {
  const response = await send(JSON.stringify(copy))
  if (response.ok) return
  const error = errorSchema.safeParse(await response.json())
  throw toAppError(error.success ? error.data : { message: 'UNKNOWN' })
}
