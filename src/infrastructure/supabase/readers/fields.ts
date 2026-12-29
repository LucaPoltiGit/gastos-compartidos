import { z } from 'zod'
import { CURRENCIES } from '@/domain/money'
import { ENTRY_KINDS, SCOPES } from '@/domain/ledger'

/** Piezas repetidas en las filas de la base. */
export const currencyField = z.enum(CURRENCIES)
export const kindField = z.enum(ENTRY_KINDS)
export const scopeField = z.enum(SCOPES)
export const centsField = z.int()
