export const ERROR_CODES = [
  'NETWORK', 'NOT_ALLOWED', 'INVALID_CREDENTIALS', 'NO_HOUSEHOLD', 'NOT_FOUND', 'CONFLICT', 'INVALID_DATA',
  'CREDIT_NEEDS_PLAN', 'PLAN_NEEDS_CREDIT', 'LOAN_OVERPAID', 'ARCHIVE_TOO_RECENT', 'ARCHIVE_CHANGED',
  'ARCHIVE_EMPTY', 'RESTORE_OTHER_HOUSEHOLD', 'RESTORE_ARCHIVE_FIRST', 'FILE_INVALID', 'FILE_CHANGED',
  'FILE_DIFFERENT', 'FILE_NOT_FULL', 'UNKNOWN',
] as const
export type ErrorCode = (typeof ERROR_CODES)[number]

export class AppError extends Error {
  readonly code: ErrorCode

  constructor(code: ErrorCode, cause?: unknown) {
    super(code, { cause })
    this.name = 'AppError'
    this.code = code
  }
}
