import { Link } from 'react-router'
import { formatMoney, type Currency } from '@/domain/money'
import { colorVar } from '@/shared/config/colors'
import { entriesPath } from '@/shared/config/routes'
import styles from './CategoryBars.module.css'

interface CategoryBarProps {
  name: string
  colorToken: string
  total: { cents: number; percent: number }
  categoryIds: string[]
  /** El monto más alto: ocupa todo el ancho. */
  max: number
  currency: Currency
}

const PERCENT = 100

export function CategoryBar({ name, colorToken, total, categoryIds, max, currency }: CategoryBarProps) {
  return (
    <li>
      <Link to={entriesPath({ kind: 'expense', categoryIds, currency })} className={styles.item}>
        <span className={styles.name}>{name}</span>
        <span className="amount">
          {formatMoney({ cents: total.cents, currency })} <span className={styles.percent}>{total.percent} %</span>
        </span>
        <span className={styles.bar} style={{ width: `${(total.cents * PERCENT) / max}%`, background: colorVar(colorToken) }} />
      </Link>
    </li>
  )
}
