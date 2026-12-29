import type { Member, PaymentMethod } from '@/domain/ledger'
import { METHOD_TEXTS as TEXTS, MethodForm, MethodList } from '@/features/payment-methods'
import { IconButton } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { Modal } from '@/shared/ui/Modal'
import { useDialog } from '../hooks/useDialog'

export function MethodSettings({ methods, members }: { methods: PaymentMethod[]; members: Member[] }) {
  const { dialog, open, close } = useDialog<{ method?: PaymentMethod }>()
  return (
    <Card title={TEXTS.title} action={<IconButton icon="plus" label={TEXTS.add} onClick={() => open({})} />}>
      <MethodList methods={methods} onEdit={(method) => open({ method })} />
      {dialog && (
        <Modal title={dialog.method ? TEXTS.edit : TEXTS.add} onClose={close}>
          <MethodForm method={dialog.method} members={members} onSaved={close} />
        </Modal>
      )}
    </Card>
  )
}
