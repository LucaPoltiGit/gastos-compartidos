import { IS_ARCHIVE_ENABLED } from './env'
import { ROUTES } from './routes'

/** Secciones de la app. Las de escritorio trabajan con archivos y solo van en la PC. */
export const SECTIONS = [
  { to: ROUTES.home, icon: 'home', text: 'home' },
  { to: ROUTES.entries, icon: 'list', text: 'entries' },
  { to: ROUTES.installments, icon: 'card', text: 'installments' },
  { to: ROUTES.goals, icon: 'target', text: 'goals' },
  { to: ROUTES.recurring, icon: 'repeat', text: 'recurring' },
  { to: ROUTES.budgets, icon: 'gauge', text: 'budgets' },
  { to: ROUTES.loans, icon: 'people', text: 'loans' },
  { to: ROUTES.settings, icon: 'settings', text: 'settings' },
] as const

const ALL_DESKTOP_SECTIONS = [
  { to: ROUTES.export, icon: 'sheet', text: 'export' },
  { to: ROUTES.backup, icon: 'download', text: 'backup' },
  { to: ROUTES.archive, icon: 'archive', text: 'archive' },
] as const

export const DESKTOP_SECTIONS = ALL_DESKTOP_SECTIONS.filter(({ to }) => to !== ROUTES.archive || IS_ARCHIVE_ENABLED)

/** En el celu, estas van en la barra de abajo y el resto en "Más". */
export const BOTTOM_ROUTES: string[] = [ROUTES.home, ROUTES.entries, ROUTES.installments]
