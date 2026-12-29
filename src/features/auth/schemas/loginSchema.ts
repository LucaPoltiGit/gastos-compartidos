import { z } from 'zod'
import { AUTH_TEXTS } from '../texts'

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email(AUTH_TEXTS.invalidEmail)),
  password: z.string().min(1, AUTH_TEXTS.missingPassword),
})
