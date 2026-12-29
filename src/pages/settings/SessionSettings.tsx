import { useQueryClient } from '@tanstack/react-query'
import { useSignOut } from '@/features/auth'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { FormError } from '@/shared/ui/FormError'
import { PAGE_TEXTS as TEXTS } from '../texts'

export function SessionSettings() {
  const signOut = useSignOut()
  const queryClient = useQueryClient()
  return (
    <Card title={TEXTS.session}>
      <FormError error={signOut.error} />
      {/* Los datos se borran de memoria: quien entre después no debe verlos. */}
      <Button variant="secondary" disabled={signOut.isPending} onClick={() => signOut.mutate(undefined, { onSuccess: () => queryClient.clear() })}>
        {TEXTS.signOut}
      </Button>
    </Card>
  )
}
