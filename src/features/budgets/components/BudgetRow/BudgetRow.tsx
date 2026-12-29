import { Link } from 'react-router'
import type { Budget, BudgetLevel, BudgetStatus } from '@/domain/budgets'
import type { Category } from '@/domain/ledger'
import { formatMoney } from '@/domain/money'
import { entriesPath } from '@/shared/config/routes'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { IconButton } from '@/shared/ui/Button'
import { CategoryBadge } from '@/shared/ui/CategoryBadge'
import { Icon } from '@/shared/ui/Icon'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { BUDGET_TEXTS as TEXTS } from '../../texts'
import styles from './BudgetRow.module.css'

interface BudgetRowProps {
  budget: Budget
  status: BudgetStatus
  category: Category
  onEdit: () => void
}

const COLORS: Record<BudgetLevel, string> = {
  ok: 'var(--color-primary)', warning: 'var(--color-warning)', reached: 'var(--color-warning)', over: 'var(--color-expense)',
}

export function BudgetRow({ budget, status, category, onEdit }: BudgetRowProps) {
  const { currency } = budget
  const money = (cents: number) => formatMoney({ cents: Math.abs(cents), currency })
  const path = entriesPath({ kind: 'expense', categoryIds: [category.id], currency })
  return (
    <li className={styles.row}>
      <CategoryBadge icon={category.icon} colorToken={category.colorToken} />
      <div className={styles.body}>
        <Link to={path} className={styles.header}>
          <span>{category.name}</span>
          <span className="amount">{TEXTS.spentOf(money(status.spentCents), money(budget.limitCents))}</span>
        </Link>
        <ProgressBar label={category.name} percent={status.percent} color={COLORS[status.level]} />
        <p className={styles.status} style={{ color: status.level === 'ok' ? undefined : COLORS[status.level] }}>
          {status.level !== 'ok' && <Icon name="warning" size={16} />}
          {TEXTS.levels[status.level](money(status.remainingCents))}
        </p>
      </div>
      <IconButton icon="edit" label={`${COMMON_TEXTS.edit} ${category.name}`} onClick={onEdit} />
    </li>
  )
}
