import type { ReactNode } from 'react'
import { ErrorState } from '../ErrorState'

interface QueryLike<T> {
  data: T | undefined
  error: unknown
  refetch: () => unknown
}

interface QueryViewProps<T> {
  query: QueryLike<T>
  loading: ReactNode
  isEmpty?: (data: T) => boolean
  empty?: ReactNode
  children: (data: T) => ReactNode
}

/** Los cuatro estados de toda pantalla con datos: cargando, error, vacío y con datos. */
export function QueryView<T>({ query, loading, isEmpty, empty, children }: QueryViewProps<T>) {
  const { data, error, refetch } = query
  // Si ya había datos se siguen mostrando: un error al refrescar no debe vaciar la pantalla.
  if (data === undefined) {
    return error ? <ErrorState error={error} onRetry={() => { refetch() }} /> : loading
  }
  return isEmpty?.(data) ? empty : children(data)
}
