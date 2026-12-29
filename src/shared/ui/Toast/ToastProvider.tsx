import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { TOAST_DURATION_MS } from '../../config/time'
import { Toast } from './Toast'
import { ToastContext, type ToastMessage } from './ToastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<ToastMessage | null>(null)
  const close = useCallback(() => setMessage(null), [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(close, TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [message, close])

  return (
    <ToastContext value={setMessage}>
      {children}
      <Toast message={message} onClose={close} />
    </ToastContext>
  )
}
