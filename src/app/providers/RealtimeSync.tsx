import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { subscribeToChanges } from '@/infrastructure/supabase/realtime'

/** Lo que carga uno aparece en el dispositivo del otro sin recargar. */
export function RealtimeSync() {
  const queryClient = useQueryClient()
  useEffect(() => subscribeToChanges(() => void queryClient.invalidateQueries()), [queryClient])
  return null
}
