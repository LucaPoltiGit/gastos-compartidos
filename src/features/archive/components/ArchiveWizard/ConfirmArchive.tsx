import { useState } from 'react'
import { formatDate, today as currentDay } from '@/domain/dates'
import { Button } from '@/shared/ui/Button'
import { FormError } from '@/shared/ui/FormError'
import { Input } from '@/shared/ui/Input'
import { useToast } from '@/shared/ui/Toast'
import type { PreparedArchive } from '../../api/archiveApi'
import { useArchivePeriod } from '../../hooks/useArchive'
import { dateRange } from '../../schemas/archivedEntries'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'
import { RowCountList } from '../ArchiveViewer/RowCountList'

interface ConfirmArchiveProps {
  prepared: PreparedArchive
  onArchived: () => void
}

export function ConfirmArchive({ prepared, onArchived }: ConfirmArchiveProps) {
  const [word, setWord] = useState('')
  const archive = useArchivePeriod()
  const showToast = useToast()
  const today = currentDay()
  const range = dateRange(prepared.deletedData)
  const count = Object.values(prepared.deletedCounts).reduce((sum, rows) => sum + rows, 0)

  function handleArchive() {
    archive.mutate(prepared, {
      onSuccess: () => {
        showToast({ text: TEXTS.archived })
        onArchived()
      },
    })
  }

  return (
    <>
      <p role="status">{TEXTS.verified}</p>
      {range && <h3>{TEXTS.willDelete(count, formatDate(range.from, today), formatDate(range.to, today))}</h3>}
      <RowCountList counts={prepared.deletedCounts} />
      <Input
        label={TEXTS.confirmLabel(TEXTS.confirmWord)} autoComplete="off" value={word}
        onChange={(event) => setWord(event.target.value)}
      />
      <FormError error={archive.error} />
      <Button variant="danger" onClick={handleArchive} disabled={word !== TEXTS.confirmWord || archive.isPending}>
        {archive.isPending ? TEXTS.archivePending : TEXTS.archiveSubmit}
      </Button>
    </>
  )
}
