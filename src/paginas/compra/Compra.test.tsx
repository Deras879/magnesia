import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { almacenCarrito, anadirAlCarrito } from '../../tienda/carrito'
import { Compra } from './Compra'
import { guardarBorrador, olvidarBorrador } from './entrega'
import { cobrar } from './pago'
import { almacenPedido } from './pedido'
import { tramos } from './tarifas'

// Lo que la simulación nunca hace, pero un servicio real sí: fallar.
vi.mock('./pago', () => ({ cobrar: vi.fn() }))

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  almacenCarrito.recargar()
  almacenPedido.recargar()
  anadirAlCarrito('barra-z')
  guardarBorrador({
    entrega: {
      nombre: 'Ana Ruiz',
      correo: 'ana@ejemplo.com',
      direccion: 'Calle Mayor 3',
      ciudad: 'Oviedo',
      postal: '33001',
      pais: 'España',
    },
  })
  Element.prototype.scrollIntoView = vi.fn()
  const rutas = [
    { path: '/compra', element: <Compra /> },
    { path: '*', element: <p>Otra página</p> },
  ]
  render(<RouterProvider router={createMemoryRouter(rutas, { initialEntries: ['/compra'] })} />)
})

afterEach(() => {
  cleanup()
  olvidarBorrador()
  vi.restoreAllMocks()
  vi.mocked(cobrar).mockReset()
})

test('si el servicio de pago falla, lo dice y se puede volver a pagar', async () => {
  vi.mocked(cobrar).mockRejectedValueOnce(new Error('sin red')).mockResolvedValueOnce({ aceptado: true })
  fireEvent.click(await screen.findByRole('button', { name: 'Pagar $91.00' }))
  expect(await screen.findByText(/No se ha podido comprobar el pago/)).toBeTruthy()
  expect(almacenPedido.leer()).toBeNull()
  expect(almacenCarrito.leer()).toHaveLength(1)

  fireEvent.click(screen.getByRole('button', { name: 'Pagar $91.00' }))
  expect(await screen.findByText('Otra página')).toBeTruthy()
  // Al servicio de pago solo le llega el importe: ningún dato de entrega.
  expect(vi.mocked(cobrar).mock.calls).toEqual([
    [9100, 'aceptado'],
    [9100, 'aceptado'],
  ])
  expect(almacenPedido.leer()?.lineas).toHaveLength(1)
  await vi.waitFor(() => expect(almacenCarrito.leer()).toEqual([]))
})

test('si no se puede calcular el envío, no se paga hasta tenerlo', async () => {
  await screen.findByRole('button', { name: 'Pagar $91.00' })
  const buscar = vi.spyOn(tramos, 'find').mockImplementation(() => {
    throw new Error('sin red')
  })
  act(() => void anadirAlCarrito('barra-z'))
  const reintentar = await screen.findByRole('button', { name: 'Volver a calcularlo' })
  fireEvent.click(screen.getByRole('button', { name: 'Pagar' }))
  expect(await screen.findByText(/Falta el precio del envío/)).toBeTruthy()
  expect(cobrar).not.toHaveBeenCalled()

  buscar.mockRestore()
  fireEvent.click(reintentar)
  expect(await screen.findByRole('button', { name: 'Pagar $170.00' })).toBeTruthy()
})
