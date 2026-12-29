import { z } from 'zod'
import type { Member } from '@/domain/ledger'
import { supabase } from '@/infrastructure/supabase/client'
import { execute, read } from '@/infrastructure/supabase/request'
import { AppError } from '@/shared/errors'

const memberSchema = z.object({
  id: z.string(), user_id: z.string().nullable(), display_name: z.string(), color_token: z.string(),
}).transform((row): Member => ({
  id: row.id, userId: row.user_id, name: row.display_name, colorToken: row.color_token,
}))

export async function fetchMembers(): Promise<Member[]> {
  const members = await read(supabase().from('household_members').select('*').order('created_at'), z.array(memberSchema))
  if (members.length === 0) throw new AppError('NO_HOUSEHOLD')
  return members
}

export const updateMember = ({ id, name, colorToken }: Omit<Member, 'userId'>): Promise<void> =>
  execute(supabase().from('household_members').update({ display_name: name, color_token: colorToken }).eq('id', id))
