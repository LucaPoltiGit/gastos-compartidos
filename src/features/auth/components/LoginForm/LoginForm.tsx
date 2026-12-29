import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/Button'
import { FormError } from '@/shared/ui/FormError'
import { Input } from '@/shared/ui/Input'
import { useSignIn } from '../../hooks/useSignIn'
import { loginSchema } from '../../schemas/loginSchema'
import { AUTH_TEXTS } from '../../texts'
import styles from './LoginForm.module.css'

export function LoginForm() {
  const signIn = useSignIn()
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  return (
    <form className={styles.form} onSubmit={handleSubmit((values) => signIn.mutate(values))} noValidate>
      <header>
        <h1>{AUTH_TEXTS.title}</h1>
        <p className={styles.subtitle}>{AUTH_TEXTS.subtitle}</p>
      </header>
      <Input
        label={AUTH_TEXTS.email} type="email" autoComplete="username"
        error={errors.email?.message} {...register('email')}
      />
      <Input
        label={AUTH_TEXTS.password} type="password" autoComplete="current-password"
        error={errors.password?.message} {...register('password')}
      />
      <FormError error={signIn.error} />
      <Button type="submit" disabled={signIn.isPending}>
        {signIn.isPending ? AUTH_TEXTS.submitting : AUTH_TEXTS.submit}
      </Button>
    </form>
  )
}
