import { z } from 'zod'
import { AppError } from '@/shared/errors'
import { toAppError, type ServiceError } from './toAppError'

interface ServiceResult {
  data: unknown
  error: ServiceError | null
}

const PAGE_SIZE = 1000

async function send(request: PromiseLike<ServiceResult>): Promise<unknown> {
  const { data, error } = await request
  if (error) throw toAppError(error)
  return data
}

/** Pide y valida: si la base devuelve algo inesperado, falla acá y no en la pantalla. */
export async function read<T>(request: PromiseLike<ServiceResult>, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await send(request))
  if (!result.success) throw new AppError('UNKNOWN', result.error)
  return result.data
}

/** Para guardar o borrar sin esperar datos de vuelta. */
export async function execute(request: PromiseLike<ServiceResult>): Promise<void> {
  await send(request)
}

/** Supabase corta en 1000 filas: esto sigue pidiendo hasta traer todas. */
export async function readAll<T>(
  requestPage: (from: number, to: number) => PromiseLike<ServiceResult>, row: z.ZodType<T>,
): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const page = await read(requestPage(from, from + PAGE_SIZE - 1), z.array(row))
    rows.push(...page)
    if (page.length < PAGE_SIZE) return rows
  }
}
