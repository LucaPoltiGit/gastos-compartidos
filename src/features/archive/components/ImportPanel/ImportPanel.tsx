import form from '@/shared/styles/form.module.css'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { FormError } from '@/shared/ui/FormError'
import { useImportCopy, useOpenFullCopy } from '../../hooks/useImport'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'
import { ArchiveViewer } from '../ArchiveViewer/ArchiveViewer'
import { FilePicker } from '../FilePicker/FilePicker'

/** Solo en la versión de escritorio: la copia manda sobre lo que haya en esta PC. */
export function ImportPanel({ onImported }: { onImported: () => void }) {
  const open = useOpenFullCopy()
  const load = useImportCopy()

  function handleSelect(file: File) {
    load.reset()
    open.mutate(file)
  }

  return (
    <Card title={TEXTS.importTitle}>
      <div className={form.form}>
        <p>{TEXTS.importDescription}</p>
        <FilePicker onSelect={handleSelect} disabled={load.isPending} />
        <FormError error={open.error} />
        {open.data && (
          <>
            <ArchiveViewer file={open.data} />
            <p><strong>{TEXTS.importWarning}</strong> {TEXTS.importSafety}</p>
            <FormError error={load.error} />
            <Button disabled={load.isPending} onClick={() => load.mutate(open.data, { onSuccess: onImported })}>
              {load.isPending ? TEXTS.importPending : TEXTS.importSubmit}
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
