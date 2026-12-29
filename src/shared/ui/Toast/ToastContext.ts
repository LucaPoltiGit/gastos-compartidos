import { createContext, useContext } from 'react'

export interface ToastMessage {
  text: string
  action?: { label: string; onClick: () => void }
}

export const ToastContext = createContext<((message: ToastMessage) => void) | null>(null)

export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) throw new Error('useToast necesita ToastProvider')
  return showToast
}
