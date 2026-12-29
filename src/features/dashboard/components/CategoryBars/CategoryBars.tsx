import { useState } from 'react'
import { findById, type Category } from '@/domain/ledger'
import type { Currency } from '@/domain/money'
import { groupSmallCategories, type CategoryTotal } from '@/domain/summary'
import { MAX_CHART_CATEGORIES } from '@/shared/config/limits'
import { Button } from '@/shared/ui/Button'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import { CategoryBar } from './CategoryBar'
import styles from './CategoryBars.module.css'
import { OTHERS, sumGroup } from './sumGroup'

interface CategoryBarsProps {
  items: CategoryTotal[]
  categories: Category[]
  currency: Currency
}

/** Barras ordenadas con monto y porcentaje a la vista: también son la alternativa en texto. */
export function CategoryBars({ items, categories, currency }: CategoryBarsProps) {
  const [isOpen, setIsOpen] = useState(false)
  if (items.length === 0) return <p className={styles.empty}>{TEXTS.noExpenses}</p>

  const { main, others } = groupSmallCategories(items, MAX_CHART_CATEGORIES)
  const visible = isOpen ? items : main
  const group = sumGroup(others)
  const max = Math.max(items[0]?.cents ?? 0, isOpen ? 0 : group.cents)

  return (
    <>
      <ul className={styles.list}>
        {visible.map((item) => {
          const category = findById(categories, item.categoryId)
          return (
            <CategoryBar
              key={item.categoryId} name={category?.name ?? ''} colorToken={category?.colorToken ?? OTHERS.colorToken}
              total={item} categoryIds={[item.categoryId]} max={max} currency={currency}
            />
          )
        })}
        {!isOpen && others.length > 0 && (
          <CategoryBar
            name={TEXTS.others(others.length)} colorToken={OTHERS.colorToken} total={group}
            categoryIds={others.map((item) => item.categoryId)} max={max} currency={currency}
          />
        )}
      </ul>
      {!isOpen && others.length > 0 && <Button variant="ghost" onClick={() => setIsOpen(true)}>{TEXTS.seeOthers}</Button>}
    </>
  )
}
