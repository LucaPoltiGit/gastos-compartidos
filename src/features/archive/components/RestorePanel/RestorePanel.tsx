import form from '@/shared/styles/form.module.css'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { FormError } from '@/shared/ui/FormError'
import { useOpenFile, useRestore } from '../../hooks/useBackup'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'
import { ArchiveViewer } from '../ArchiveViewer/ArchiveViewer'
import { FilePicker } from '../FilePicker/FilePicker'

export function RestorePanel() {
  const open = useOpenFile()
  const restore = useRestore()

  function handleSelect(file: File) {
    restore.reset()
    open.mutate(file)
  }

  return (
    <Card title={TEXTS.restoreTitle}>
      <div className={form.form}>
        <p>{TEXTS.restoreDescription}</p>
        <FilePicker onSelect={handleSelect} disabled={restore.isPending} />
        <FormError error={open.error} />
        {open.data && (
          <>
            <ArchiveViewer file={open.data} />
            <p>{TEXTS.restoreHint}</p>
            <FormError error={restore.error} />
            {restore.data === undefined
              ? (
                <Button variant="secondary" disabled={restore.isPending} onClick={() => restore.mutate(open.data)}>
                  {restore.isPending ? TEXTS.restorePending : TEXTS.restoreSubmit}
                </Button>
              )
              : <p role="status"><strong>{TEXTS.restored(restore.data)}</strong></p>}
          </>
        )}
      </div>
    </Card>
  )
}
