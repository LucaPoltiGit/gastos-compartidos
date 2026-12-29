import type { ReactNode } from 'react'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { useReferences, type References } from '../../hooks/useReferences'

const ROWS = 4

export function WithReferences({ children }: { children: (references: References) => ReactNode }) {
  const query = useReferences()
  return <QueryView query={query} loading={<Skeleton count={ROWS} />}>{children}</QueryView>
}
