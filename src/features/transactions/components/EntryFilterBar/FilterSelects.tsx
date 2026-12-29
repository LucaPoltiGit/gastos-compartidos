import { ENTRY_KINDS, SCOPES, type EntryFilters, type ReferenceData } from '@/domain/ledger'
import { CURRENCIES } from '@/domain/money'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Select } from '@/shared/ui/Select'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import styles from './EntryFilterBar.module.css'

interface FilterSelectsProps {
  filters: EntryFilters
  references: ReferenceData
  onChange: (filters: EntryFilters) => void
}

const SEVERAL = 'several'
const names = (items: { id: string; name: string }[]) => items.map(({ id, name }) => ({ value: id, label: name }))
const labels = <T extends string>(values: readonly T[], texts: Record<T, string>) =>
  values.map((value) => ({ value, label: texts[value] }))

export function FilterSelects({ filters, references, onChange }: FilterSelectsProps) {
  const { categoryIds } = filters
  const several = categoryIds && categoryIds.length > 1 ? [{ value: SEVERAL, label: TEXTS.severalCategories }] : []
  const any = { value: '', label: TEXTS.any }
  const find = <T extends string>(values: readonly T[], value: string) => values.find((item) => item === value)

  return (
    <div className={styles.selects}>
      <Select
        label={TEXTS.kindFilter} options={[any, ...labels(ENTRY_KINDS, TEXTS.kinds)]} value={filters.kind ?? ''}
        onChange={(event) => onChange({ ...filters, kind: find(ENTRY_KINDS, event.target.value) })}
      />
      <Select
        label={COMMON_TEXTS.category} options={[{ value: '', label: TEXTS.anyFemale }, ...several, ...names(references.categories)]}
        value={several.length > 0 ? SEVERAL : categoryIds?.[0] ?? ''}
        onChange={(event) => onChange({ ...filters, categoryIds: event.target.value ? [event.target.value] : undefined })}
      />
      <Select
        label={TEXTS.paymentMethod} options={[any, ...names(references.methods)]} value={filters.paymentMethodId ?? ''}
        onChange={(event) => onChange({ ...filters, paymentMethodId: event.target.value || undefined })}
      />
      <Select
        label={TEXTS.person} options={[any, ...names(references.members)]} value={filters.paidBy ?? ''}
        onChange={(event) => onChange({ ...filters, paidBy: event.target.value || undefined })}
      />
      <Select
        label={TEXTS.scope} options={[any, ...labels(SCOPES, TEXTS.scopes)]} value={filters.scope ?? ''}
        onChange={(event) => onChange({ ...filters, scope: find(SCOPES, event.target.value) })}
      />
      <Select
        label={COMMON_TEXTS.currency} options={[{ value: '', label: TEXTS.anyFemale }, ...labels(CURRENCIES, COMMON_TEXTS.currencies)]}
        value={filters.currency ?? ''}
        onChange={(event) => onChange({ ...filters, currency: find(CURRENCIES, event.target.value) })}
      />
    </div>
  )
}
