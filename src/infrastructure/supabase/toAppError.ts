import { AppError, ERROR_CODES, type ErrorCode } from '@/shared/errors'

export interface ServiceError {
  message: string
  code?: string | undefined
}

const CODES: Record<string, ErrorCode> = {
  '42501': 'NOT_ALLOWED',
  '23505': 'CONFLICT',
  '23502': 'INVALID_DATA',
  '23503': 'INVALID_DATA',
  '23514': 'INVALID_DATA',
  '22003': 'INVALID_DATA',
  '22P02': 'INVALID_DATA',
  PGRST116: 'NOT_FOUND',
  PGRST301: 'NOT_ALLOWED',
  PGRST303: 'NOT_ALLOWED',
  invalid_credentials: 'INVALID_CREDENTIALS',
}

const NETWORK_ERROR = /fetch|network|load failed|timeout/i

/** Nuestras funciones SQL avisan con el código como mensaje: "LOAN_OVERPAID". */
const ownCode = (message: string) => ERROR_CODES.find((code) => code === message)

export function toAppError(error: ServiceError): AppError {
  const known = ownCode(error.message) ?? CODES[error.code ?? '']
  if (known) return new AppError(known, error)
  return new AppError(NETWORK_ERROR.test(error.message) ? 'NETWORK' : 'UNKNOWN', error)
}
