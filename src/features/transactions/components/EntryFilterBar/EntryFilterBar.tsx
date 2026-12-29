import type { EntryFilters, ReferenceData } from '@/domain/ledger'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Input } from '@/shared/ui/Input'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import { FilterSelects } from './FilterSelects'
import styles from './EntryFilterBar.module.css'

interface EntryFilterBarProps {
  filters: EntryFilters
  references: ReferenceData
  isAllMonths: boolean
  onChange: (filters: EntryFilters) => void
  onAllMonthsChange: (isAllMonths: boolean) => void
}

export function EntryFilterBar({ filters, references, isAllMonths, onChange, onAllMonthsChange }: EntryFilterBarProps) {
  const isDesktop = useIsDesktop()
  const { text = '', ...selects } = filters
  const activeCount = Object.values(selects).filter(Boolean).length

  return (
    <div className={styles.bar} role="search">
      <Input
        label={TEXTS.search} type="search" placeholder={TEXTS.searchPlaceholder} value={text}
        onChange={(event) => onChange({ ...filters, text: event.target.value })}
      />
      <Checkbox
        label={TEXTS.allMonths} checked={isAllMonths} onChange={(event) => onAllMonthsChange(event.target.checked)}
      />
      <details className={styles.filters} open={isDesktop || activeCount > 0}>
        <summary>{activeCount > 0 ? `${TEXTS.filters} (${activeCount})` : TEXTS.filters}</summary>
        <FilterSelects filters={filters} references={references} onChange={onChange} />
        {activeCount > 0 && <Button variant="ghost" onClick={() => onChange({ text })}>{TEXTS.clearFilters}</Button>}
      </details>
    </div>
  )
}
