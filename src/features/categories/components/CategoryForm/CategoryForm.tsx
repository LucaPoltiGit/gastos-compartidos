import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import type { Category } from '@/domain/ledger'
import { COLOR_TOKENS } from '@/shared/config/colors'
import form from '@/shared/styles/form.module.css'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { useSaveCategory } from '../../hooks/useSaveCategory'
import { categorySchema } from '../../schemas/categorySchema'
import { CATEGORY_TEXTS } from '../../texts'
import { ColorPicker } from '../ColorPicker/ColorPicker'

interface CategoryFormProps {
  category?: Category | undefined
  onSaved: () => void
}

const NEW_CATEGORY = { name: '', icon: '', colorToken: COLOR_TOKENS[0], kind: 'expense' as const }
const KIND_OPTIONS = [
  { value: 'expense' as const, label: CATEGORY_TEXTS.kinds.expense },
  { value: 'income' as const, label: CATEGORY_TEXTS.kinds.income },
]

export function CategoryForm({ category, onSaved }: CategoryFormProps) {
  const save = useSaveCategory()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: category ?? NEW_CATEGORY,
  })

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => save.mutate({ ...values, id: category?.id }, { onSuccess: onSaved }))}
    >
      {!category && (
        <Controller
          control={control} name="kind"
          render={({ field }) => (
            <SegmentedControl label={CATEGORY_TEXTS.kind} options={KIND_OPTIONS} value={field.value} onChange={field.onChange} />
          )}
        />
      )}
      <div className={form.columns}>
        <Input label={CATEGORY_TEXTS.name} error={errors.name?.message} {...register('name')} />
        <Input label={CATEGORY_TEXTS.icon} hint={CATEGORY_TEXTS.iconHint} error={errors.icon?.message} {...register('icon')} />
      </div>
      <Controller
        control={control} name="colorToken"
        render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} />}
      />
      <FormActions isPending={save.isPending} error={save.error} />
    </form>
  )
}
