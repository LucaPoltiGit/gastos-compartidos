import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { PAYMENT_TYPES, type Member, type PaymentMethod } from '@/domain/ledger'
import form from '@/shared/styles/form.module.css'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { useSavePaymentMethod } from '../../hooks/useSavePaymentMethod'
import { methodSchema } from '../../schemas/methodSchema'
import { METHOD_TEXTS } from '../../texts'

interface MethodFormProps {
  method?: PaymentMethod | undefined
  members: Member[]
  onSaved: () => void
}

const TYPE_OPTIONS = PAYMENT_TYPES.map((value) => ({ value, label: METHOD_TEXTS.types[value] }))

const toFormValues = (method?: PaymentMethod) => ({
  name: method?.name ?? '',
  type: method?.type ?? ('credit' as const),
  ownerId: method?.ownerId ?? '',
  closingDay: String(method?.closingDay ?? ''),
  dueDay: String(method?.dueDay ?? ''),
})

export function MethodForm({ method, members, onSaved }: MethodFormProps) {
  const save = useSavePaymentMethod()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(methodSchema), defaultValues: toFormValues(method),
  })
  const isCredit = useWatch({ control, name: 'type' }) === 'credit'
  const owners = [{ value: '', label: METHOD_TEXTS.sharedOwner }, ...members.map(({ id, name }) => ({ value: id, label: name }))]

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => save.mutate({ ...values, id: method?.id }, { onSuccess: onSaved }))}
    >
      {!method && <Select label={METHOD_TEXTS.type} options={TYPE_OPTIONS} {...register('type')} />}
      <Input label={METHOD_TEXTS.name} error={errors.name?.message} {...register('name')} />
      <Select label={METHOD_TEXTS.owner} options={owners} {...register('ownerId')} />
      {isCredit && (
        <div className={form.columns}>
          <Input
            label={METHOD_TEXTS.closingDay} inputMode="numeric" hint={METHOD_TEXTS.daysHint}
            error={errors.closingDay?.message} {...register('closingDay')}
          />
          <Input label={METHOD_TEXTS.dueDay} inputMode="numeric" error={errors.dueDay?.message} {...register('dueDay')} />
        </div>
      )}
      <FormActions isPending={save.isPending} error={save.error} />
    </form>
  )
}
