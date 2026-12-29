import type { LedgerEntry } from '@/domain/ledger'
import type { PlanInput } from '@/domain/installments'

export type TransactionInput = Omit<LedgerEntry, 'id' | 'source' | 'sourceId' | 'month' | 'installment'>

/** Lo que sale del formulario: con crédito es una compra en cuotas; sin crédito, un movimiento. */
export type MovementInput =
  | { type: 'transaction'; transaction: TransactionInput }
  | { type: 'plan'; plan: PlanInput }
