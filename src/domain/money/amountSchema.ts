import { z } from 'zod'
import { MAX_AMOUNT_CENTS } from '@/shared/config/limits'
import { parseMoney } from './parseMoney'

const toCents = (text: string) => parseMoney(text) ?? 0
const isValid = (text: string) => toCents(text) > 0 && toCents(text) <= MAX_AMOUNT_CENTS

/** Campo de monto de un formulario: entra el texto escrito y salen centavos. */
export const amountSchema = (message: string) => z.string().refine(isValid, message).transform(toCents)
