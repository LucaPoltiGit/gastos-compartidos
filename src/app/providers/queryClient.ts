import { MutationCache, onlineManager, QueryClient } from '@tanstack/react-query'
import { IS_LOCAL_APP } from '@/shared/config/env'
import { QUERY_STALE_MS } from '@/shared/config/time'

// TanStack supone que hay internet al arrancar: sin esto, abrir la app sin conexión no se recupera sola al volver.
onlineManager.setOnline(IS_LOCAL_APP || navigator.onLine)

export const queryClient: QueryClient = new QueryClient({
  mutationCache: new MutationCache({
    // Un gasto cambia el panel, los presupuestos y las listas: se refresca todo lo que esté a la vista.
    onSuccess: () => { void queryClient.invalidateQueries() },
  }),
  defaultOptions: {
    // "always": sin internet falla enseguida con un mensaje, en vez de quedar en pausa y guardar más tarde.
    queries: {
      staleTime: QUERY_STALE_MS, networkMode: 'always', refetchOnReconnect: true,
      // La librería de Supabase ya reintenta las lecturas: repetirlo acá multiplicaría la espera.
      retry: false,
    },
    mutations: { networkMode: 'always' },
  },
})
