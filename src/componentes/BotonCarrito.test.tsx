import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { buscarProducto } from '../productos'
import { BotonCarrito } from './BotonCarrito'

test('el rechazo se borra al cambiar la cantidad pedida', () => {
  const banco = buscarProducto('banco-plano')!
  const { rerender } = render(<BotonCarrito producto={banco} cantidad={9} />)
  fireEvent.click(screen.getByRole('button'))
  const estado = screen.getByRole('status')
  expect(estado.textContent).toBe('Solo quedan 8 más')
  expect(estado.dataset.rechazado).toBe('true')

  rerender(<BotonCarrito producto={banco} cantidad={3} />)
  expect(estado.textContent).toBe('Quedan 8')
  expect(estado.dataset.rechazado).toBeUndefined()

  fireEvent.click(screen.getByRole('button'))
  expect(estado.textContent).toBe('Llevas 3 de 8')
})
