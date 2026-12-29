import type { InputHTMLAttributes, Ref } from 'react'
import styles from './Checkbox.module.css'

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  ref?: Ref<HTMLInputElement>
}

export function Checkbox({ label, ...props }: CheckboxProps) {
  return (
    <label className={styles.label}>
      <input type="checkbox" className={styles.box} {...props} />
      {label}
    </label>
  )
}
