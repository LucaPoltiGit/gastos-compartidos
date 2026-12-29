import { today } from '@/domain/dates'
import { ARCHIVE_TEXTS, BackupPanel, RestorePanel } from '@/features/archive'
import { IS_LOCAL_APP } from '@/shared/config/env'
import { PageHeader } from '@/shared/ui/PageHeader'
import { DesktopOnly } from '../components/DesktopOnly'
import styles from '../components/FilePage.module.css'
import { WithReferences } from '../components/WithReferences'
import { LocalImport } from './LocalImport'

export default function BackupPage() {
  return (
    <DesktopOnly>
      <PageHeader title={ARCHIVE_TEXTS.backupTitle} />
      <div className={styles.page}>
        <WithReferences>{(references) => <BackupPanel references={references} today={today()} />}</WithReferences>
        {IS_LOCAL_APP ? <LocalImport /> : <RestorePanel />}
      </div>
    </DesktopOnly>
  )
}
