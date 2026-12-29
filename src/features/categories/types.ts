import type { Category } from '@/domain/ledger'

/** Sin id es una categoría nueva. */
export type CategoryInput = Omit<Category, 'id' | 'isArchived'> & { id?: string | undefined }
