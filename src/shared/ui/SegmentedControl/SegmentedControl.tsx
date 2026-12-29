import { useId } from 'react'
import styles from './SegmentedControl.module.css'

interface SegmentedControlProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  hideLabel?: boolean
}

/** Radios de verdad: se manejan con flechas y se anuncian como grupo. */
export function SegmentedControl<T extends string>({ label, options, value, onChange, hideLabel }: SegmentedControlProps<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className={hideLabel ? 'visually-hidden' : styles.legend}>{label}</legend>
      <div className={styles.group}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio" name={name} className="visually-hidden"
              checked={option.value === value} onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
