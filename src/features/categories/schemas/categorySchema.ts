import { z } from 'zod'
import { ENTRY_KINDS } from '@/domain/ledger'
import { MAX_NAME_LENGTH } from '@/shared/config/limits'
import { COMMON_TEXTS } from '@/shared/texts/common'

const MAX_ICON_LENGTH = 16

export const categorySchema = z.object({
  name: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_NAME_LENGTH),
  icon: z.string().trim().min(1, COMMON_TEXTS.required).max(MAX_ICON_LENGTH),
  colorToken: z.string(),
  kind: z.enum(ENTRY_KINDS),
})
