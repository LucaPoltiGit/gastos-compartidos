import { expect, it } from 'vitest'
import { toAppError } from './toAppError'

it.each([
  [{ message: 'TypeError: Failed to fetch', code: '' }, 'NETWORK'],
  [{ message: 'LOAN_OVERPAID', code: 'P0001' }, 'LOAN_OVERPAID'],
  [{ message: 'duplicate key value', code: '23505' }, 'CONFLICT'],
  [{ message: 'new row violates row-level security policy', code: '42501' }, 'NOT_ALLOWED'],
  [{ message: 'Invalid login credentials', code: 'invalid_credentials' }, 'INVALID_CREDENTIALS'],
  [{ message: 'otra cosa' }, 'UNKNOWN'],
])('%o es %s', (error, code) => expect(toAppError(error).code).toBe(code))
