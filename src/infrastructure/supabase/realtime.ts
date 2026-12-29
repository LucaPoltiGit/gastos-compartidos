import { REALTIME_DEBOUNCE_MS } from '@/shared/config/time'
import { supabase } from './client'

/** Avisa cuando cambia algo del hogar. Junta cambios seguidos, como los de una restauración. */
export function subscribeToChanges(onChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  const notify = () => {
    clearTimeout(timer)
    timer = setTimeout(onChange, REALTIME_DEBOUNCE_MS)
  }
  const channel = supabase()
    .channel('household-changes')
    .on('postgres_changes', { event: '*', schema: 'public' }, notify)
    .subscribe()

  return () => {
    clearTimeout(timer)
    void supabase().removeChannel(channel)
  }
}
