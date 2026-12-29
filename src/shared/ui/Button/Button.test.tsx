import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { Button, IconButton } from '.'

it('no envía formularios si no se le pide', async () => {
  const onSubmit = vi.fn()
  render(<form onSubmit={onSubmit}><Button>Ver</Button></form>)
  await userEvent.click(screen.getByRole('button', { name: 'Ver' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

it('el botón de ícono tiene nombre accesible', () => {
  render(<IconButton icon="trash" label="Borrar" />)
  expect(screen.getByRole('button', { name: 'Borrar' })).toBeVisible()
})
