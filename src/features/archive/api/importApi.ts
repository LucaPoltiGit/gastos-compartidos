import { importCopy } from '@/infrastructure/local/importCopy'
import { STORAGE_KEYS } from '@/shared/config/storage'
import type { BackupFile } from '../types'

export async function loadCopy({ data, exportedAt }: BackupFile): Promise<void> {
  await importCopy({ data, exportedAt })
  // El borrador apunta a categorías que quizás ya no existen.
  localStorage.removeItem(STORAGE_KEYS.entryDraft)
}
