import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ENTRY_KINDS, type EntryFilters } from '@/domain/ledger'
import { CURRENCIES } from '@/domain/money'
import { ENTRY_PARAMS } from '@/shared/config/routes'

function readParams(params: URLSearchParams): EntryFilters {
  const kind = params.get(ENTRY_PARAMS.kind)
  const currency = params.get(ENTRY_PARAMS.currency)
  return {
    kind: ENTRY_KINDS.find((item) => item === kind),
    currency: CURRENCIES.find((item) => item === currency),
    categoryIds: params.get(ENTRY_PARAMS.categories)?.split(','),
  }
}

/**
 * Tipo, moneda y categorías viven en la dirección: así llegan los toques en los gráficos,
 * se conservan al volver de editar y se limpian al tocar "Movimientos" en el menú.
 */
export function useEntryFilters() {
  const [params, setParams] = useSearchParams()
  const [rest, setRest] = useState<EntryFilters>({})
  const filters: EntryFilters = { ...rest, ...readParams(params) }

  function changeFilters(next: EntryFilters) {
    setRest(next)
    const nextParams = new URLSearchParams()
    if (next.kind) nextParams.set(ENTRY_PARAMS.kind, next.kind)
    if (next.currency) nextParams.set(ENTRY_PARAMS.currency, next.currency)
    if (next.categoryIds) nextParams.set(ENTRY_PARAMS.categories, next.categoryIds.join(','))
    setParams(nextParams, { replace: true })
  }

  return { filters, changeFilters }
}
