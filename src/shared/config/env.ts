import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
})

/** Archivar borra datos de la base: queda apagado hasta probar una restauración en ese entorno. */
export const IS_ARCHIVE_ENABLED = import.meta.env.VITE_ARCHIVE_ENABLED === 'true'

/** Versión de escritorio: los datos están en esta PC, sin internet ni contraseña. */
export const IS_LOCAL_APP = import.meta.env.VITE_LOCAL_APP === 'true'

const result = envSchema.safeParse(import.meta.env)

/** Null si falta configurar: la app lo explica en pantalla en vez de romperse. */
export const env = result.success
  ? { supabaseUrl: result.data.VITE_SUPABASE_URL, supabaseKey: result.data.VITE_SUPABASE_PUBLISHABLE_KEY }
  : null
