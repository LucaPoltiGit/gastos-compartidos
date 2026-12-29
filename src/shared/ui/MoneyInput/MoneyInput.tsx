import type { ReactNode, Ref } from 'react'
import { Field } from '../Field'
import { maskAmount } from './maskAmount'
import styles from './MoneyInput.module.css'

interface MoneyInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  /** "$" o "US$": la moneda siempre está a la vista. */
  symbol: string
  size?: 'normal' | 'large'
  error?: string | undefined
  hint?: ReactNode
  autoFocus?: boolean
  name?: string
  ref?: Ref<HTMLInputElement>
}

/** El valor es texto: convertirlo a centavos es tarea de domain. */
export function MoneyInput({ label, onChange, symbol, size = 'normal', error, hint, ...props }: MoneyInputProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => (
        <div className={`${styles.box} ${styles[size]}`} data-invalid={Boolean(error)}>
          <span aria-hidden="true">{symbol}</span>
          <input
            className={`${styles.input} amount`} inputMode="decimal" autoComplete="off" placeholder="0"
            onChange={(event) => onChange(maskAmount(event.target.value))}
            {...control} {...props}
          />
        </div>
      )}
    </Field>
  )
}
