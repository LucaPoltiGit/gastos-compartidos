import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { IS_ARCHIVE_ENABLED } from '@/shared/config/env'
import { ROUTES } from '@/shared/config/routes'
import { AppLayout } from './layout/AppLayout'
import { CrashScreen } from './layout/CrashScreen'

/** Cada pantalla se baja recién al abrirla. */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([{
  element: <AppLayout />,
  errorElement: <CrashScreen />,
  HydrateFallback: () => null,
  children: [
    { path: ROUTES.home, lazy: page(() => import('@/pages/home/HomePage')) },
    { path: ROUTES.entries, lazy: page(() => import('@/pages/entries/EntriesPage')) },
    { path: ROUTES.newEntry, lazy: page(() => import('@/pages/entry-editor/NewEntryPage')) },
    { path: ROUTES.editTransaction, lazy: page(() => import('@/pages/entry-editor/EditTransactionPage')) },
    { path: ROUTES.installments, lazy: page(() => import('@/pages/installments/InstallmentsPage')) },
    { path: ROUTES.editPlan, lazy: page(() => import('@/pages/entry-editor/EditPlanPage')) },
    { path: ROUTES.goals, lazy: page(() => import('@/pages/goals/GoalsPage')) },
    { path: ROUTES.recurring, lazy: page(() => import('@/pages/recurring/RecurringPage')) },
    { path: ROUTES.budgets, lazy: page(() => import('@/pages/budgets/BudgetsPage')) },
    { path: ROUTES.loans, lazy: page(() => import('@/pages/loans/LoansPage')) },
    { path: ROUTES.settings, lazy: page(() => import('@/pages/settings/SettingsPage')) },
    { path: ROUTES.more, lazy: page(() => import('@/pages/more/MorePage')) },
    { path: ROUTES.export, lazy: page(() => import('@/pages/export/ExportPage')) },
    { path: ROUTES.backup, lazy: page(() => import('@/pages/backup/BackupPage')) },
    ...(IS_ARCHIVE_ENABLED ? [{ path: ROUTES.archive, lazy: page(() => import('@/pages/archive/ArchivePage')) }] : []),
    { path: '*', lazy: page(() => import('@/pages/not-found/NotFoundPage')) },
  ],
}])
