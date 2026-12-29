import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import { Field } from '../Field'
import fieldStyles from '../Field/Field.module.css'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string | undefined
  hint?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function Input({ label, error, hint, ...props }: InputProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => <input className={fieldStyles.control} {...control} {...props} />}
    </Field>
  )
}
