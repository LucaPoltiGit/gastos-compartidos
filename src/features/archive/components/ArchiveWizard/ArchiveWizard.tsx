import { useState } from 'react'
import type { MonthString } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'
import form from '@/shared/styles/form.module.css'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { FormError } from '@/shared/ui/FormError'
import { Select } from '@/shared/ui/Select'
import { usePrepareArchive, useVerifyArchive } from '../../hooks/useArchive'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'
import { FilePicker } from '../FilePicker/FilePicker'
import { ConfirmArchive } from './ConfirmArchive'
import { cutoffOptions } from './cutoffOptions'

interface ArchiveWizardProps {
  references: ReferenceData
  currentMonth: MonthString
}

/** Los pasos aparecen de a uno: no se puede borrar sin haber comprobado el archivo. */
export function ArchiveWizard({ references, currentMonth }: ArchiveWizardProps) {
  const options = cutoffOptions(currentMonth)
  const [cutoff, setCutoff] = useState(options[0]?.value ?? '')
  const prepare = usePrepareArchive()
  const verify = useVerifyArchive()
  const prepared = prepare.data

  function restart(nextCutoff = cutoff) {
    setCutoff(nextCutoff)
    prepare.reset()
    verify.reset()
  }

  function generate() {
    verify.reset()
    prepare.mutate({ cutoff, references })
  }

  return (
    <Card>
      <div className={form.form}>
        <p>{TEXTS.archiveDescription}</p>
        <p>{TEXTS.archiveKeeps}</p>
        <Select label={TEXTS.cutoff} options={options} value={cutoff} onChange={(event) => restart(event.target.value)} />
        <FormError error={prepare.error} />
        <Button variant="secondary" icon="download" onClick={generate} disabled={prepare.isPending}>
          {prepare.isPending ? TEXTS.generating : TEXTS.generate}
        </Button>
        {prepared && (
          <>
            <h3>{TEXTS.verify}</h3>
            <p>{TEXTS.verifyHint}</p>
            <FilePicker onSelect={(selected) => verify.mutate({ selected, prepared })} />
            <FormError error={verify.error} />
          </>
        )}
        {prepared && verify.isSuccess && <ConfirmArchive prepared={prepared} onArchived={() => restart()} />}
      </div>
    </Card>
  )
}
