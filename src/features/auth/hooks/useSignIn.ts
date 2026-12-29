import { useMutation } from '@tanstack/react-query'
import { signIn } from '../api/authApi'

export const useSignIn = () =>
  useMutation({ mutationFn: (values: { email: string; password: string }) => signIn(values.email, values.password) })
