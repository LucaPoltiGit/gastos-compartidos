import { useState } from 'react'

/** Qué ventana está abierta. Hay una sola a la vez. */
export function useDialog<T>() {
  const [dialog, setDialog] = useState<T | null>(null)
  return { dialog, open: (next: T) => setDialog(next), close: () => setDialog(null) }
}
