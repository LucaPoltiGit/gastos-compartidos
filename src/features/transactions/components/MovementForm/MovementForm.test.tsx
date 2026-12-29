import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import type { Category, PaymentMethod } from '@/domain/ledger'
import { AppError } from '@/shared/errors'
import type { MovementValues } from '../../schemas/movementSchema'
import { MovementForm } from './MovementForm'

const category = (id: string, kind: Category['kind']): Category => ({
  id, name: id, icon: '🛒', colorToken: 'category-1', kind, isArchived: false,
})
const methods: PaymentMethod[] = [
  { id: 'cash', name: 'Efectivo', type: 'cash', ownerId: null, closingDay: null, dueDay: null, isArchived: false },
  { id: 'visa', name: 'Visa', type: 'credit', ownerId: null, closingDay: 24, dueDay: 5, isArchived: false },
]
const defaults: MovementValues = {
  kind: 'expense', amount: '', currency: 'ARS', categoryId: '', date: '2026-12-28', paymentMethodId: 'cash',
  paidBy: 'm1', scope: 'shared', note: '', count: '1', amountMode: 'total', firstDueMonth: '',
}

function renderForm(props: Partial<Parameters<typeof MovementForm>[0]> = {}) {
  const onSubmit = vi.fn()
  render(
    <MovementForm
      mode="new" defaults={defaults} categories={[category('Comida', 'expense'), category('Sueldo', 'income')]}
      methods={methods} members={[{ id: 'm1', userId: 'u1', name: 'Luca', colorToken: 'category-1' }]}
      isPending={false} error={null} onSubmit={onSubmit} {...props}
    />,
  )
  return onSubmit
}
const firstArg = (fn: ReturnType<typeof vi.fn>): unknown => fn.mock.calls[0]?.[0]

it('monto, categoría y guardar alcanzan para cargar un gasto', async () => {
  const onSubmit = renderForm()
  expect(screen.getByLabelText('¿Cuánto gastaste?')).toHaveFocus()
  await userEvent.keyboard('12500')
  await userEvent.click(screen.getByRole('radio', { name: 'Comida' }))
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(firstArg(onSubmit)).toMatchObject({
    type: 'transaction', transaction: { cents: 1_250_000, categoryId: 'Comida', date: '2026-12-28', paidBy: 'm1' },
  })
})

it('con crédito pide cuotas y propone el mes según el cierre', async () => {
  const onSubmit = renderForm()
  await userEvent.keyboard('100000')
  await userEvent.click(screen.getByRole('radio', { name: 'Comida' }))
  await userEvent.selectOptions(screen.getByLabelText('Medio de pago'), 'visa')
  await userEvent.clear(screen.getByLabelText('Cuotas'))
  await userEvent.type(screen.getByLabelText('Cuotas'), '3')
  expect(screen.getByLabelText('Primera cuota')).toHaveValue('2027-02-01')
  expect(screen.getByText(/de feb 27 a abr 27/)).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(firstArg(onSubmit)).toMatchObject({
    type: 'plan', plan: { totalCents: 10_000_000, count: 3, firstDueMonth: '2027-02-01' },
  })
})

it('el mes corregido a mano se respeta', async () => {
  const onSubmit = renderForm({
    mode: 'plan', defaults: { ...defaults, amount: '10', categoryId: 'Comida', paymentMethodId: 'visa', firstDueMonth: '2027-01-01' },
  })
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(firstArg(onSubmit)).toMatchObject({ plan: { firstDueMonth: '2027-01-01' } })
})

it('un ingreso muestra sus categorías y no ofrece tarjeta de crédito', async () => {
  renderForm()
  await userEvent.click(screen.getByLabelText('Ingreso'))
  expect(screen.getByRole('radio', { name: 'Sueldo' })).toBeInTheDocument()
  expect(screen.queryByRole('radio', { name: 'Comida' })).not.toBeInTheDocument()
  expect(screen.queryByRole('option', { name: 'Visa' })).not.toBeInTheDocument()
})

it('dice qué falta y no guarda', async () => {
  const onSubmit = renderForm()
  await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(await screen.findByText('Elegí una categoría')).toBeVisible()
  expect(screen.getByText(/Escribí un monto mayor a cero/)).toBeVisible()
  expect(onSubmit).not.toHaveBeenCalled()
})

it('si falla el guardado explica el error y conserva lo escrito', () => {
  renderForm({ defaults: { ...defaults, amount: '99' }, error: new AppError('NETWORK') })
  expect(screen.getByRole('alert')).toHaveTextContent('No pudimos conectarnos')
  expect(screen.getByLabelText('¿Cuánto gastaste?')).toHaveValue('99')
})
