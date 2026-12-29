import { useMutation } from '@tanstack/react-query'
import { signOut } from '../api/authApi'

export const useSignOut = () => useMutation({ mutationFn: signOut })
