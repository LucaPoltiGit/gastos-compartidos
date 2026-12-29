export const MAX_AMOUNT_CENTS = 9_000_000_000_000
export const MAX_INSTALLMENTS = 60
export const MAX_NOTE_LENGTH = 200
export const MAX_NAME_LENGTH = 40
export const MAX_LONG_NAME_LENGTH = 60

export const MONTHS_IN_YEAR = 12
export const UPCOMING_MONTHS = 12
export const EVOLUTION_MONTHS = 12
/** Lo más reciente siempre queda en la base: no se archiva. */
export const MIN_MONTHS_KEPT = 12

/** Con más categorías que estas, las menores se agrupan en "Otras". */
export const MAX_CHART_CATEGORIES = 7

export const BUDGET_WARNING_RATIO = 0.8
export const BUDGET_LIMIT_RATIO = 1

export const UPCOMING_DUE_DAYS = 15
export const RECENT_ENTRIES = 5
export const SEARCH_RESULTS_LIMIT = 200
export const USAGE_SAMPLE_SIZE = 300

export const BACKUP_REMINDER_DAYS = 30
export const BACKUP_FORMAT_VERSION = 1

export const MIN_SEARCH_LENGTH = 2
/** Las que se ven sin tocar "Ver todas": tres filas de cuatro, para que entren las iniciales. */
export const VISIBLE_CATEGORIES = 12
/** Meses que se ofrecen para la primera cuota, desde el de la compra. */
export const FIRST_DUE_MONTH_OPTIONS = 5

/** Meses que se pueden elegir al exportar: cinco años y las cuotas del que viene. */
export const EXPORTABLE_MONTHS = 72
export const FUTURE_EXPORT_MONTHS = 12

/** Límites que abarcan cualquier movimiento, para pedir "todo". */
export const ALL_MONTHS = { first: '2000-01-01', last: '2100-12-01' } as const
/** Cuántos meses de corte se ofrecen al archivar. */
export const ARCHIVE_CUTOFF_OPTIONS = 60
