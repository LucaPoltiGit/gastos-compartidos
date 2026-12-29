import { IS_LOCAL_APP } from '../config/env'
import { AppError, type ErrorCode } from './AppError'

const NETWORK = IS_LOCAL_APP
  ? 'La base de esta PC no responde. Cerrá la ventana y volvé a abrir la app: lo que ya guardaste no se pierde.'
  : 'No pudimos conectarnos. Revisá internet y probá de nuevo. Si sigue igual, puede que la base esté en pausa: se reactiva desde el panel de Supabase.'

/** Cada mensaje dice qué pasó y qué hacer. */
const MESSAGES: Record<ErrorCode, string> = {
  NETWORK,
  NOT_ALLOWED: 'Tu sesión no tiene permiso para esto. Cerrá sesión y volvé a entrar.',
  INVALID_CREDENTIALS: 'El correo o la contraseña no coinciden. Revisalos y probá de nuevo.',
  NO_HOUSEHOLD: 'Tu usuario todavía no está en ningún hogar. Hay que agregarlo desde el panel de Supabase.',
  NOT_FOUND: 'Esto ya no existe. Puede que lo hayan borrado desde el otro dispositivo.',
  CONFLICT: 'Ya hay uno igual cargado. Revisá la lista antes de volver a guardar.',
  INVALID_DATA: 'Hay un dato que no se pudo guardar. Revisá lo que cargaste.',
  CREDIT_NEEDS_PLAN: 'Las compras con crédito se cargan en cuotas. Elegí la cantidad de cuotas y guardá de nuevo.',
  PLAN_NEEDS_CREDIT: 'Las cuotas necesitan una tarjeta de crédito. Elegí una y guardá de nuevo.',
  LOAN_OVERPAID: 'Ese pago es más de lo que falta. Cargá un monto igual o menor.',
  ARCHIVE_TOO_RECENT: 'Los últimos 12 meses no se archivan. Elegí una fecha anterior.',
  ARCHIVE_CHANGED: 'Algo cambió desde que guardaste el archivo, así que no se borró nada. Generá el archivo de nuevo.',
  ARCHIVE_EMPTY: 'No hay nada para archivar antes de esa fecha.',
  RESTORE_OTHER_HOUSEHOLD: 'Este archivo es de otro hogar y no se puede restaurar acá.',
  RESTORE_ARCHIVE_FIRST: 'Después de esta copia archivaron un período. Restaurá primero el archivo de ese período y después esta copia.',
  FILE_INVALID: 'Ese archivo no es una copia de esta app. Elegí el .json que descargaste.',
  FILE_CHANGED: 'El archivo está dañado o fue modificado. Usá otra copia.',
  FILE_DIFFERENT: 'Ese no es el archivo que acabás de generar. Elegí el .json recién descargado.',
  FILE_NOT_FULL: 'Ese archivo no es una copia completa. Elegí el .json que empieza con "gastos-copia".',
  UNKNOWN: 'Algo salió mal y no sabemos qué. Probá de nuevo en un momento.',
}

export function errorMessage(error: unknown): string {
  return MESSAGES[error instanceof AppError ? error.code : 'UNKNOWN']
}
