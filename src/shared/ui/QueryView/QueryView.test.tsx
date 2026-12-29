import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { AppError } from '../../errors'
import { QueryView } from '.'

function renderView(query: { data?: string[]; error?: unknown }) {
  const refetch = vi.fn()
  render(
    <QueryView
      query={{ data: query.data, error: query.error ?? null, refetch }}
      loading="Cargando" isEmpty={(items) => items.length === 0} empty="Vacío"
    >
      {(items) => items.join()}
    </QueryView>,
  )
  return refetch
}

it('muestra cargando, vacío y datos', () => {
  renderView({})
  expect(screen.getByText('Cargando')).toBeVisible()
  renderView({ data: [] })
  expect(screen.getByText('Vacío')).toBeVisible()
  renderView({ data: ['a', 'b'] })
  expect(screen.getByText('a,b')).toBeVisible()
})

it('explica el error y permite reintentar', async () => {
  const refetch = renderView({ error: new AppError('NETWORK') })
  expect(screen.getByRole('alert')).toHaveTextContent('No pudimos conectarnos')
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(refetch).toHaveBeenCalledOnce()
})

it('no tapa los datos si falla al refrescar', () => {
  renderView({ data: ['a'], error: new AppError('NETWORK') })
  expect(screen.getByText('a')).toBeVisible()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
