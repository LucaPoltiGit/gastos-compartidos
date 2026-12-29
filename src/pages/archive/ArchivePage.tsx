import { monthOf, today } from '@/domain/dates'
import { ARCHIVE_TEXTS, ArchiveHistory, ArchiveWizard } from '@/features/archive'
import { PageHeader } from '@/shared/ui/PageHeader'
import { DesktopOnly } from '../components/DesktopOnly'
import styles from '../components/FilePage.module.css'
import { WithReferences } from '../components/WithReferences'

export default function ArchivePage() {
  const day = today()
  return (
    <DesktopOnly>
      <PageHeader title={ARCHIVE_TEXTS.archiveTitle} />
      <div className={styles.page}>
        <WithReferences>{(references) => <ArchiveWizard references={references} currentMonth={monthOf(day)} />}</WithReferences>
        <ArchiveHistory today={day} />
      </div>
    </DesktopOnly>
  )
}
