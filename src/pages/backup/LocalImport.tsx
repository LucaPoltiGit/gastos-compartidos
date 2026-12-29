import { useQueryClient } from '@tanstack/react-query'
import { ARCHIVE_TEXTS, ImportPanel } from '@/features/archive'
import { useSignOut } from '@/features/auth'
import { useToast } from '@/shared/ui/Toast'

/** La copia trae su propio usuario: se vuelve a entrar para tomarlo. */
export function LocalImport() {
  const signOut = useSignOut()
  const queryClient = useQueryClient()
  const showToast = useToast()

  function handleImported() {
    showToast({ text: ARCHIVE_TEXTS.imported })
    signOut.mutate(undefined, { onSuccess: () => queryClient.clear() })
  }

  return <ImportPanel onImported={handleImported} />
}
