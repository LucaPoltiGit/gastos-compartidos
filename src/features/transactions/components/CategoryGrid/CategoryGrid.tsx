import { useState } from 'react'
import type { Category } from '@/domain/ledger'
import { colorVar } from '@/shared/config/colors'
import { VISIBLE_CATEGORIES } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button } from '@/shared/ui/Button'
import { TRANSACTION_TEXTS } from '../../texts'
import styles from './CategoryGrid.module.css'

interface CategoryGridProps {
  /** Ordenadas: las más usadas primero. */
  categories: Category[]
  value: string
  onChange: (id: string) => void
  error?: string | undefined
}

export function CategoryGrid({ categories, value, onChange, error }: CategoryGridProps) {
  const [showAll, setShowAll] = useState(false)
  const isSelectedHidden = categories.findIndex((category) => category.id === value) >= VISIBLE_CATEGORIES
  const isExpanded = showAll || isSelectedHidden || categories.length <= VISIBLE_CATEGORIES
  const visible = isExpanded ? categories : categories.slice(0, VISIBLE_CATEGORIES)

  return (
    <fieldset aria-describedby={error ? 'category-error' : undefined}>
      <legend className={styles.legend}>{COMMON_TEXTS.category}</legend>
      <div className={styles.grid}>
        {visible.map((category) => (
          <label key={category.id} className={styles.option} style={{ '--option-color': colorVar(category.colorToken) }}>
            <input
              type="radio" name="category" className="visually-hidden"
              checked={category.id === value} onChange={() => onChange(category.id)}
            />
            <span className={styles.icon} aria-hidden="true">{category.icon}</span>
            <span className={styles.name}>{category.name}</span>
          </label>
        ))}
      </div>
      {!isExpanded && (
        <Button variant="ghost" onClick={() => setShowAll(true)}>{TRANSACTION_TEXTS.showAll}</Button>
      )}
      {error && <p id="category-error" className={styles.error} role="alert">{error}</p>}
    </fieldset>
  )
}
