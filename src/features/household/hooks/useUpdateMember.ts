import { useMutation } from '@tanstack/react-query'
import { updateMember } from '../api/membersApi'

export const useUpdateMember = () => useMutation({ mutationFn: updateMember })
