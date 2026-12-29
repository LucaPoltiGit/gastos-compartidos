import { EXPORT_TEXTS, ExportForm } from '@/features/export'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Card } from '@/shared/ui/Card'
import { PageHeader } from '@/shared/ui/PageHeader'
import { DesktopOnly } from '../components/DesktopOnly'
import { WithReferences } from '../components/WithReferences'
import styles from '../components/FilePage.module.css'

export default function ExportPage() {
  const { month } = useSelectedMonth()
  return (
    <DesktopOnly>
      <PageHeader title={EXPORT_TEXTS.title} />
      <div className={styles.page}>
        <Card>
          <p>{EXPORT_TEXTS.description}</p>
          <WithReferences>{(references) => <ExportForm currentMonth={month} references={references} />}</WithReferences>
          <p className={styles.note}>{EXPORT_TEXTS.note}</p>
        </Card>
      </div>
    </DesktopOnly>
  )
}
