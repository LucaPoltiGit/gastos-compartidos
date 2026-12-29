import type { Ref, SelectHTMLAttributes } from 'react'
import { Field } from '../Field'
import fieldStyles from '../Field/Field.module.css'

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: SelectOption[]
  error?: string | undefined
  hint?: string | undefined
  ref?: Ref<HTMLSelectElement>
}

export function Select({ label, options, error, hint, ...props }: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => (
        <select className={fieldStyles.control} {...control} {...props}>
          {options.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}
        </select>
      )}
    </Field>
  )
}
