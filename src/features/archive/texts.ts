import { IS_LOCAL_APP } from '@/shared/config/env'

const BACKUP_REASON = IS_LOCAL_APP
  ? 'los datos están solo en esta PC y se perderían si se rompe'
  : 'el plan gratuito de Supabase no guarda copias'

export const ARCHIVE_TEXTS = {
  backupTitle: 'Copia de seguridad',
  backupDescription: `Baja todo a esta PC y no borra nada. Conviene hacerla una vez por mes, porque ${BACKUP_REASON}.`,
  backupFiles: 'Se descargan dos archivos: el .json permite restaurar y el .xlsx es para mirar. Guarden los dos en un lugar seguro.',
  backupSubmit: 'Hacer una copia',
  backupPending: 'Armando la copia…',
  backupDone: (name: string) => `Descargamos ${name}`,
  lastBackup: (date: string) => `Última copia en esta PC: ${date}`,
  neverBackup: 'En esta PC todavía no hicieron ninguna copia.',
  reminder: 'Hace más de un mes que no hacen una copia de seguridad en esta PC.',
  reminderAction: 'Hacer una copia',

  restoreTitle: 'Abrir o restaurar un archivo',
  restoreDescription: 'Elegí el .json de una copia o de un período archivado. Primero ves qué tiene; restaurar es aparte.',
  restoreSubmit: 'Restaurar en la app',
  restorePending: 'Restaurando…',
  restoreHint: 'Agrega solo lo que falta. Lo que ya está no se cambia ni se duplica.',
  restored: (count: number) => (count === 0 ? 'No faltaba nada: ya estaba todo.' : `Volvieron ${count} registros.`),

  importTitle: 'Cargar una copia',
  importDescription: 'Elegí el .json de una copia, de la app web o de esta. Primero ves qué tiene y después decidís si la cargás.',
  importWarning: 'Reemplaza todo lo que hay en esta PC.',
  importSafety: 'Antes guardamos lo actual en la carpeta NuestraPlata\\copias de tu usuario, por si te arrepentís.',
  importSubmit: 'Reemplazar todo con esta copia',
  importPending: 'Cargando la copia…',
  imported: 'Listo, cargamos la copia',

  chooseFile: 'Elegir archivo .json',
  fileFrom: (date: string) => `Fecha del archivo: ${date}`,
  types: { backup: 'Copia completa', archive: 'Período archivado' },
  viewEntries: (count: number) => `Ver sus ${count} movimientos`,
  columns: { date: 'Fecha', detail: 'Detalle', category: 'Categoría', amount: 'Monto' },
  tables: {
    transactions: 'Movimientos', installment_plans: 'Compras con crédito', installments: 'Cuotas', recurring_rules: 'Gastos fijos',
    recurring_occurrences: 'Pagos de gastos fijos', budgets: 'Presupuestos', goals: 'Metas', savings_movements: 'Movimientos de ahorro',
    loans: 'Deudas', loan_payments: 'Pagos de deudas', categories: 'Categorías', payment_methods: 'Medios de pago',
    household_members: 'Personas', households: 'Hogar', archives: 'Archivados', monthly_summaries: 'Totales archivados',
  },

  archiveTitle: 'Archivar un período',
  archiveDescription: 'Baja los meses viejos a esta PC y los saca de la app. Es opcional: no hace falta para liberar espacio.',
  archiveKeeps: 'Se conservan los totales de cada mes, las compras con cuotas pendientes, las deudas abiertas, las metas y los ahorros.',
  cutoff: 'Archivar todo lo anterior a',
  generate: '1. Generar y guardar los archivos',
  generating: 'Armando los archivos…',
  verify: '2. Elegí el .json que acabás de guardar',
  verifyHint: 'Así comprobamos que el archivo existe y está completo antes de borrar.',
  verified: 'El archivo está bien: coinciden las filas, los totales y la firma.',
  willDelete: (count: number, from: string, to: string) => `3. Se van a borrar ${count} registros, del ${from} al ${to}`,
  confirmLabel: (word: string) => `Escribí ${word} para confirmar`,
  confirmWord: 'ARCHIVAR',
  archiveSubmit: 'Archivar y borrar',
  archivePending: 'Archivando…',
  archived: 'Período archivado',
  history: 'Archivados hasta ahora',
  historyItem: (date: string) => `Todo lo anterior al ${date}`,
  historyRestored: 'Restaurado',
} as const
