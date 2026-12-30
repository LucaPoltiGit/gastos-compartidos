import { Link } from 'react-router'
import { formatRelativeDate, type DateString } from '@/domain/dates'
import { formatMoney } from '@/domain/money'
import type { Due } from '@/domain/upcoming'
import { ROUTES } from '@/shared/config/routes'
import list from '@/shared/styles/list.module.css'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import styles from './DueList.module.css'

const PATHS = { recurring: ROUTES.recurring, card: ROUTES.installments, loan: ROUTES.loans, collection: ROUTES.loans } as const

export function DueList({ dues, today }: { dues: Due[]; today: DateString }) {
  if (dues.length === 0) return <p className={list.detail}>{TEXTS.noUpcoming}</p>
  return (
    <ul>
      {dues.map((due) => {
        const date = formatRelativeDate(due.date, today).toLowerCase()
        return (
          <li key={due.id}>
            <Link to={PATHS[due.source]} className={list.row}>
              <div className={list.main}>
                <p className={list.title}>{due.name}</p>
                <p className={list.detail}>
                  {TEXTS.sources[due.source]}, {due.installment && `${TEXTS.installment(due.installment.number, due.installment.count)}, `}<span className={due.isOverdue ? styles.overdue : undefined}>
                    {(due.isOverdue ? TEXTS.overdue(date) : TEXTS.due(date)).toLowerCase()}
                  </span>
                </p>
              </div>
              <span className="amount">{due.amounts.map(formatMoney).join(' y ')}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
