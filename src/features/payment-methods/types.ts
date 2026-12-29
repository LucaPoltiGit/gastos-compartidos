import type { PaymentMethod } from '@/domain/ledger'

/** Sin id es un medio nuevo. */
export type PaymentMethodInput = Omit<PaymentMethod, 'id' | 'isArchived'> & { id?: string | undefined }
