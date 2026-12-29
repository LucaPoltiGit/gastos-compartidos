import { QueryClientProvider } from '@tanstack/react-query'
import { env } from '@/shared/config/env'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ToastProvider } from '@/shared/ui/Toast'
import { queryClient } from './providers/queryClient'
import { SessionGate } from './SessionGate'
import { APP_TEXTS } from './texts'
import { UpdatePrompt } from './UpdatePrompt'

export function App() {
  if (!env) return <EmptyState title={APP_TEXTS.missingConfigTitle} description={APP_TEXTS.missingConfig} />
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <SessionGate />
        <UpdatePrompt />
      </ToastProvider>
    </QueryClientProvider>
  )
}
