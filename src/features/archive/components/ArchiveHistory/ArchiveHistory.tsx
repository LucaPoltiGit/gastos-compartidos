import { formatDate, type DateString } from '@/domain/dates'
import list from '@/shared/styles/list.module.css'
import { Card } from '@/shared/ui/Card'
import { useArchives } from '../../hooks/useArchive'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'

/** Aparece solo si alguna vez se archivó. */
export function ArchiveHistory({ today }: { today: DateString }) {
  const { data = [] } = useArchives()
  if (data.length === 0) return null
  return (
    <Card title={TEXTS.history}>
      <ul>
        {data.map((archive) => (
          <li key={archive.id} className={list.row}>
            <div className={list.main}>
              <p>{TEXTS.historyItem(formatDate(archive.cutoff, today))}</p>
              <p className={list.detail}>{archive.fileName}</p>
            </div>
            {archive.isRestored && <span className={list.detail}>{TEXTS.historyRestored}</span>}
          </li>
        ))}
      </ul>
    </Card>
  )
}
