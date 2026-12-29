import { useState, type SubmitEvent } from 'react'
import type { Member } from '@/domain/ledger'
import { MAX_NAME_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button } from '@/shared/ui/Button'
import { FormError } from '@/shared/ui/FormError'
import { Input } from '@/shared/ui/Input'
import { useToast } from '@/shared/ui/Toast'
import { useUpdateMember } from '../../hooks/useUpdateMember'
import { HOUSEHOLD_TEXTS } from '../../texts'
import styles from './MemberForm.module.css'

interface MemberFormProps {
  member: Member
  position: number
}

export function MemberForm({ member, position }: MemberFormProps) {
  const [name, setName] = useState(member.name)
  const update = useUpdateMember()
  const showToast = useToast()

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    update.mutate({ ...member, name: name.trim() }, { onSuccess: () => showToast({ text: HOUSEHOLD_TEXTS.saved }) })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Input
        label={HOUSEHOLD_TEXTS.person(position)} value={name} required maxLength={MAX_NAME_LENGTH}
        onChange={(event) => setName(event.target.value)}
      />
      <Button type="submit" variant="secondary" disabled={update.isPending || !name.trim()}>{COMMON_TEXTS.save}</Button>
      <FormError error={update.error} />
    </form>
  )
}
