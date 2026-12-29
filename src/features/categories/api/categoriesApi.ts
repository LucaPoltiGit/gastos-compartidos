import { z } from 'zod'
import type { Category } from '@/domain/ledger'
import { supabase } from '@/infrastructure/supabase/client'
import { kindField } from '@/infrastructure/supabase/readers/fields'
import { execute, read } from '@/infrastructure/supabase/request'
import type { CategoryInput } from '../types'

const categorySchema = z.object({
  id: z.string(), name: z.string(), icon: z.string(), color_token: z.string(), kind: kindField,
  archived_at: z.string().nullable(),
}).transform((row): Category => ({
  id: row.id, name: row.name, icon: row.icon, colorToken: row.color_token, kind: row.kind,
  isArchived: row.archived_at !== null,
}))

export const fetchCategories = (): Promise<Category[]> =>
  read(supabase().from('categories').select('*').order('created_at').order('name'), z.array(categorySchema))

export function saveCategory({ id, name, icon, colorToken, kind }: CategoryInput): Promise<void> {
  const row = { name, icon, color_token: colorToken }
  const table = supabase().from('categories')
  return execute(id ? table.update(row).eq('id', id) : table.insert({ ...row, kind }))
}

export const setCategoryArchived = ({ id, isArchived }: Pick<Category, 'id' | 'isArchived'>): Promise<void> =>
  execute(supabase().from('categories')
    .update({ archived_at: isArchived ? new Date().toISOString() : null }).eq('id', id))
