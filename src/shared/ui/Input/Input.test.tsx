import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Input } from '.'

it('asocia la etiqueta y el error con el campo', () => {
  render(<Input label="Nombre" error="Completá este campo" />)
  const input = screen.getByLabelText('Nombre')
  expect(input).toBeInvalid()
  expect(input).toHaveAccessibleDescription('Completá este campo')
})
