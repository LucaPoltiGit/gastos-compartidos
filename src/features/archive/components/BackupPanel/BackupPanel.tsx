import { formatRelativeDate, type DateString } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'
import form from '@/shared/styles/form.module.css'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { FormError } from '@/shared/ui/FormError'
import { useToast } from '@/shared/ui/Toast'
import { readLastBackup } from '../../hooks/lastBackup'
import { useMakeBackup } from '../../hooks/useBackup'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'

export function BackupPanel({ references, today }: { references: ReferenceData; today: DateString }) {
  const backup = useMakeBackup()
  const showToast = useToast()
  const { date } = readLastBackup(today)
  return (
    <Card>
      <div className={form.form}>
        <p>{TEXTS.backupDescription}</p>
        <p>{TEXTS.backupFiles}</p>
        <p><strong>{date ? TEXTS.lastBackup(formatRelativeDate(date, today).toLowerCase()) : TEXTS.neverBackup}</strong></p>
        <FormError error={backup.error} />
        <Button
          icon="download" disabled={backup.isPending}
          onClick={() => backup.mutate(references, { onSuccess: (name) => showToast({ text: TEXTS.backupDone(name) }) })}
        >
          {backup.isPending ? TEXTS.backupPending : TEXTS.backupSubmit}
        </Button>
      </div>
    </Card>
  )
}
