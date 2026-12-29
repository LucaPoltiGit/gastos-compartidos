import { STORAGE_KEYS } from '@/shared/config/storage'
import { movementValuesSchema, type MovementValues } from '../schemas/movementSchema'

/** Lo que se estaba cargando sobrevive a cerrar la app o quedarse sin internet. */
export function readDraft(): MovementValues | null {
  const saved = localStorage.getItem(STORAGE_KEYS.entryDraft)
  if (!saved) return null
  try {
    return movementValuesSchema.parse(JSON.parse(saved))
  } catch {
    // Un borrador ilegible, por ejemplo de una versión anterior, no sirve: se descarta.
    clearDraft()
    return null
  }
}

export function saveDraft(values: MovementValues) {
  const isWorthKeeping = values.amount !== '' || values.note !== ''
  if (isWorthKeeping) localStorage.setItem(STORAGE_KEYS.entryDraft, JSON.stringify(values))
  else clearDraft()
}

export const clearDraft = () => localStorage.removeItem(STORAGE_KEYS.entryDraft)
