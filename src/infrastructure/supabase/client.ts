import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from '@/shared/config/env'
import type { Database } from './database.types'

let client: SupabaseClient<Database> | undefined

/** Se crea al primer uso: sin configuración, la app igual llega a mostrar qué falta. */
export function supabase(): SupabaseClient<Database> {
  if (!env) throw new Error('Falta configurar Supabase en .env')
  client ??= createClient<Database>(env.supabaseUrl, env.supabaseKey)
  return client
}
