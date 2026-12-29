import { useEffect } from 'react'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button } from '@/shared/ui/Button'
import { FormError } from '@/shared/ui/FormError'
import { useSignIn } from '../../hooks/useSignIn'

/** La base de esta PC tiene un solo usuario y no controla la contraseña. */
const LOCAL_USER = { email: 'local', password: 'local' }

/** En la versión de escritorio se entra solo. */
export function LocalSignIn() {
  const { mutate, error } = useSignIn()
  useEffect(() => mutate(LOCAL_USER), [mutate])
  if (!error) return null
  return (
    <div>
      <FormError error={error} />
      <Button onClick={() => mutate(LOCAL_USER)}>{COMMON_TEXTS.retry}</Button>
    </div>
  )
}
