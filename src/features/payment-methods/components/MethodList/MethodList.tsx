import type { PaymentMethod } from '@/domain/ledger'
import list from '@/shared/styles/list.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button, IconButton } from '@/shared/ui/Button'
import { FormError } from '@/shared/ui/FormError'
import { useArchiveMethod } from '../../hooks/useArchiveMethod'
import { METHOD_TEXTS } from '../../texts'

interface MethodListProps {
  methods: PaymentMethod[]
  onEdit: (method: PaymentMethod) => void
}

function describe({ name, type, closingDay, dueDay, isArchived }: PaymentMethod): string {
  if (isArchived) return METHOD_TEXTS.hidden
  if (closingDay && dueDay) return METHOD_TEXTS.cardDetail(closingDay, dueDay)
  // "Efectivo, Efectivo" no agrega nada.
  return METHOD_TEXTS.types[type] === name ? '' : METHOD_TEXTS.types[type]
}

export function MethodList({ methods, onEdit }: MethodListProps) {
  const archive = useArchiveMethod()
  return (
    <>
      <FormError error={archive.error} />
      <ul>
        {methods.map((method) => (
          <li key={method.id} className={list.row}>
            <div className={list.main}>
              <p className={list.title}>{method.name}</p>
              <p className={list.detail}>{describe(method)}</p>
            </div>
            <Button
              variant="ghost" disabled={archive.isPending}
              onClick={() => archive.mutate({ id: method.id, isArchived: !method.isArchived })}
            >
              {method.isArchived ? METHOD_TEXTS.restore : METHOD_TEXTS.archive}
            </Button>
            <IconButton icon="edit" label={`${COMMON_TEXTS.edit} ${method.name}`} onClick={() => onEdit(method)} />
          </li>
        ))}
      </ul>
    </>
  )
}
