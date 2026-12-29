import { useId } from 'react'
import { COLOR_TOKENS, colorVar } from '@/shared/config/colors'
import { CATEGORY_TEXTS } from '../../texts'
import styles from './ColorPicker.module.css'

interface ColorPickerProps {
  value: string
  onChange: (token: string) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const name = useId()
  return (
    <fieldset>
      <legend className={styles.legend}>{CATEGORY_TEXTS.color}</legend>
      <div className={styles.grid}>
        {COLOR_TOKENS.map((token, index) => (
          <label key={token} className={styles.option} style={{ color: colorVar(token) }}>
            <input
              type="radio" name={name} className="visually-hidden" aria-label={CATEGORY_TEXTS.colorOption(index + 1)}
              checked={token === value} onChange={() => onChange(token)}
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
