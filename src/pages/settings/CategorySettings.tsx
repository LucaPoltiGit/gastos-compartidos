import { useState } from 'react'
import { ENTRY_KINDS, type Category, type EntryKind } from '@/domain/ledger'
import { CATEGORY_TEXTS as TEXTS, CategoryForm, CategoryList } from '@/features/categories'
import { IconButton } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { Modal } from '@/shared/ui/Modal'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { useDialog } from '../hooks/useDialog'

const KIND_OPTIONS = ENTRY_KINDS.map((value) => ({ value, label: TEXTS.kinds[value] }))

export function CategorySettings({ categories }: { categories: Category[] }) {
  const [kind, setKind] = useState<EntryKind>('expense')
  const { dialog, open, close } = useDialog<{ category?: Category }>()
  return (
    <Card title={TEXTS.title} action={<IconButton icon="plus" label={TEXTS.add} onClick={() => open({})} />}>
      <SegmentedControl label={TEXTS.kind} hideLabel options={KIND_OPTIONS} value={kind} onChange={setKind} />
      <CategoryList categories={categories.filter((category) => category.kind === kind)} onEdit={(category) => open({ category })} />
      {dialog && (
        <Modal title={dialog.category ? TEXTS.edit : TEXTS.add} onClose={close}>
          <CategoryForm category={dialog.category} onSaved={close} />
        </Modal>
      )}
    </Card>
  )
}
