import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { APP_TEXTS } from '../texts'

/** Última red: también cubre una pantalla que no se pudo descargar tras una actualización. */
export function CrashScreen() {
  return (
    <EmptyState
      title={APP_TEXTS.crashTitle} description={APP_TEXTS.crashDescription}
      action={<Button onClick={() => window.location.reload()}>{APP_TEXTS.reload}</Button>}
    />
  )
}
