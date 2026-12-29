import { useState } from 'react'
import { Controller, FormProvider } from 'react-hook-form'
import type { Category, Member, PaymentMethod } from '@/domain/ledger'
import form from '@/shared/styles/form.module.css'
import { FormActions } from '@/shared/ui/FormActions'
import { useMovementForm } from '../../hooks/useMovementForm'
import type { MovementValues } from '../../schemas/movementSchema'
import type { MovementInput } from '../../types'
import { AmountFields } from '../AmountFields/AmountFields'
import { CategoryGrid } from '../CategoryGrid/CategoryGrid'
import { CreditFields } from '../CreditFields/CreditFields'
import { DetailFields } from '../DetailFields/DetailFields'
import styles from './MovementForm.module.css'

interface MovementFormProps {
  defaults: MovementValues
  mode: 'new' | 'transaction' | 'plan'
  categories: Category[]
  methods: PaymentMethod[]
  members: Member[]
  isPending: boolean
  error: unknown
  onSubmit: (movement: MovementInput) => void
  onChange?: (values: MovementValues) => void
  onDelete?: () => void
}

export function MovementForm({ defaults, mode, members, isPending, error, onSubmit, onDelete, ...options }: MovementFormProps) {
  // Los datos del servidor se refrescan solos: no deben pisar lo que se está editando.
  const [initial] = useState(defaults)
  const { form: hookForm, values, changeKind, isCredit, categories, methods } = useMovementForm({ defaults: initial, ...options })

  return (
    <FormProvider {...hookForm}>
      <form className={form.form} onSubmit={hookForm.handleSubmit(onSubmit)} noValidate>
        <AmountFields canChangeKind={mode !== 'plan'} autoFocus={mode === 'new'} onKindChange={changeKind} />
        <Controller
          control={hookForm.control} name="categoryId"
          render={({ field, fieldState }) => (
            <CategoryGrid
              key={values.kind} categories={categories} value={field.value}
              onChange={field.onChange} error={fieldState.error?.message}
            />
          )}
        />
        <DetailFields methods={methods} members={members}>
          {isCredit && <CreditFields values={values} />}
        </DetailFields>
        <div className={styles.footer}>
          <FormActions isPending={isPending} error={error} onDelete={onDelete} />
        </div>
      </form>
    </FormProvider>
  )
}
