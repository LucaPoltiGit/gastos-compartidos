import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { proposeFirstDueMonth } from '@/domain/installments'
import type { Category, EntryKind, PaymentMethod } from '@/domain/ledger'
import { movementSchema, type MovementValues } from '../schemas/movementSchema'

interface MovementFormOptions {
  defaults: MovementValues
  categories: Category[]
  methods: PaymentMethod[]
  onChange?: ((values: MovementValues) => void) | undefined
}

/** Coordina los campos que dependen de otros: tipo, tarjeta y primera cuota. */
export function useMovementForm({ defaults, categories, methods, onChange }: MovementFormOptions) {
  const form = useForm({ resolver: zodResolver(movementSchema(methods)), defaultValues: defaults })
  const { control, setValue, subscribe } = form
  const values = useWatch({ control, compute: (current: MovementValues) => current })
  const card = methods.find((method) => method.id === values.paymentMethodId && method.type === 'credit')
  const { closingDay, dueDay } = card ?? {}

  useEffect(() => {
    if (!onChange) return
    return subscribe({ formState: { values: true }, callback: ({ values: current }) => onChange(current) })
  }, [subscribe, onChange])

  // Se propone de nuevo al cambiar tarjeta o fecha, pero no pisa lo ya guardado al abrir.
  const cycleKey = `${values.paymentMethodId}|${values.date}`
  const savedKey = defaults.firstDueMonth ? `${defaults.paymentMethodId}|${defaults.date}` : ''
  useEffect(() => {
    if (!closingDay || !dueDay || !values.date) return
    const month = cycleKey === savedKey
      ? defaults.firstDueMonth : proposeFirstDueMonth(values.date, { closingDay, dueDay })
    setValue('firstDueMonth', month)
  }, [cycleKey, savedKey, closingDay, dueDay, values.date, defaults.firstDueMonth, setValue])

  function changeKind(kind: EntryKind) {
    setValue('kind', kind)
    setValue('categoryId', '')
    // Un ingreso no se cobra con tarjeta de crédito.
    const fallback = methods.find((method) => method.type !== 'credit')
    if (kind === 'income' && card && fallback) setValue('paymentMethodId', fallback.id)
  }

  return {
    form, values, changeKind,
    isCredit: card !== undefined,
    categories: categories.filter((category) => category.kind === values.kind),
    methods: values.kind === 'income' ? methods.filter((method) => method.type !== 'credit') : methods,
  }
}
