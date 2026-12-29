import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useToast } from '@/shared/ui/Toast'
import { APP_TEXTS } from './texts'

export function UpdatePrompt() {
  const { needRefresh: [needsRefresh], updateServiceWorker } = useRegisterSW()
  const showToast = useToast()

  useEffect(() => {
    if (!needsRefresh) return
    showToast({
      text: APP_TEXTS.updateReady,
      action: { label: APP_TEXTS.update, onClick: () => void updateServiceWorker(true) },
    })
  }, [needsRefresh, showToast, updateServiceWorker])

  return null
}
