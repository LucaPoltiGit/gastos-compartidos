import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { MoneyInput } from '.'
import { maskAmount } from './maskAmount'

describe('maskAmount', () => {
  it.each([
    ['12500', '12.500'], ['12.5000', '125.000'], ['1234567,891', '1.234.567,89'], ['007', '7'], [',5', '0,5'],
    ['12.', '12,'], ['1500.50', '1.500,50'], ['12.50', '1.250'], ['$ 1a2', '12'], ['', ''], ['0', '0'],
  ])('%s queda %s', (text, expected) => expect(maskAmount(text)).toBe(expected))
})

function Example() {
  const [value, setValue] = useState('')
  return <MoneyInput label="Monto" symbol="$" value={value} onChange={setValue} />
}

it('agrupa miles mientras se escribe y abre el teclado numérico', async () => {
  render(<Example />)
  const input = screen.getByLabelText('Monto')
  await userEvent.type(input, '12500,50')
  expect(input).toHaveValue('12.500,50')
  expect(input).toHaveAttribute('inputmode', 'decimal')
})
