import type { Member, ReferenceData } from '@/domain/ledger'
import { useCategories } from '@/features/categories'
import { useMembers } from '@/features/household'
import { usePaymentMethods } from '@/features/payment-methods'
import { STORAGE_KEYS } from '@/shared/config/storage'
import { useCurrentUserId } from '@/shared/hooks/useCurrentUserId'

export interface References extends ReferenceData {
  currentMember: Member
}

/** A quién proponer en "Pagó": la última persona elegida en este dispositivo o, si no hay, la del correo. */
function defaultMember(members: Member[], userId: string): Member | undefined {
  const lastPayer = localStorage.getItem(STORAGE_KEYS.lastPayer)
  return members.find((member) => member.id === lastPayer) ?? members.find((member) => member.userId === userId)
}

/** Categorías, medios de pago y personas: casi todas las pantallas los necesitan juntos. */
export function useReferences() {
  const userId = useCurrentUserId()
  const [members, categories, methods] = [useMembers(), useCategories(), usePaymentMethods()]
  const currentMember = members.data && defaultMember(members.data, userId)
  const data: References | undefined = members.data && categories.data && methods.data && currentMember
    ? { members: members.data, categories: categories.data, methods: methods.data, currentMember }
    : undefined
  return {
    data,
    error: members.error ?? categories.error ?? methods.error,
    refetch: () => Promise.all([members.refetch(), categories.refetch(), methods.refetch()]),
  }
}
