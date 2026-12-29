import { Link } from 'react-router'
import { formatSignedMoney, type Currency } from '@/domain/money'
import type { MonthResult } from '@/domain/summary'
import { entriesPath, ROUTES } from '@/shared/config/routes'
import { Icon } from '@/shared/ui/Icon'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import styles from './AvailableCard.module.css'

interface BreakdownListProps {
  result: MonthResult
  currency: Currency
}

/** Cada renglón lleva a lo que lo forma. Ahorro y préstamos aparecen solo si hubo. */
export function BreakdownList({ result, currency }: BreakdownListProps) {
  const lines = [
    { key: 'income' as const, cents: result.incomeCents, to: entriesPath({ kind: 'income', currency }) },
    { key: 'expense' as const, cents: -result.expenseCents, to: entriesPath({ kind: 'expense', currency }) },
    { key: 'saving' as const, cents: -result.savingCents, to: ROUTES.goals },
    { key: 'loan' as const, cents: -result.loanCents, to: ROUTES.loans },
  ].filter(({ key, cents }) => cents !== 0 || key === 'income' || key === 'expense')

  return (
    <ul>
      {lines.map(({ key, cents, to }) => (
        <li key={key}>
          <Link to={to} className={styles.line}>
            <span className={styles.dot} data-part={key} />
            <span className={styles.lineName}>{TEXTS.lines[key]}</span>
            <span className="amount">{formatSignedMoney({ cents: cents || 0, currency })}</span>
            <Icon name="right" size={16} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
