import type { ReactNode } from 'react'
import { useController, type Control, type FieldPathByValue, type FieldValues } from 'react-hook-form'
import { MoneyInput } from '../MoneyInput'

interface MoneyFieldProps<T extends FieldValues, Output> {
  control: Control<T, unknown, Output>
  name: FieldPathByValue<T, string>
  label: string
  symbol: string
  hint?: ReactNode
  autoFocus?: boolean
}

/** MoneyInput conectado a un formulario. */
export function MoneyField<T extends FieldValues, Output>({ control, name, ...props }: MoneyFieldProps<T, Output>) {
  const { field, fieldState } = useController({ control, name })
  return <MoneyInput error={fieldState.error?.message} {...field} {...props} />
}
