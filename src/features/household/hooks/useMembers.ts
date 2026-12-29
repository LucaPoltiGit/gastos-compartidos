import { useQuery } from '@tanstack/react-query'
import { fetchMembers } from '../api/membersApi'
import { householdKeys } from '../queryKeys'

export const useMembers = () => useQuery({ queryKey: householdKeys.members, queryFn: fetchMembers })
