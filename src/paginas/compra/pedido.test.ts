import { beforeEach, expect, test } from 'vitest'
import { calcularCarrito } from '../../tienda/carrito'
import { calcularEnvio } from './envio'
import { almacenPedido, crearPedido, lineasDePedido, totalConEnvio, totalProductos } from './pedido'

const lineas = lineasDePedido(
  calcularCarrito([
    { id: 'disco-olimpico-goma', variante: '25kg', cantidad: 2 },
    { id: 'barra-z', cantidad: 1 },
  ]).lineas,
)

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
  almacenPedido.recargar()
})

test('el total son los productos más el envío elegido', async () => {
  expect(totalProductos(lineas)).toBe(29700)
  // 58 kg: tramo de 50 a 100.
  const opciones = await calcularEnvio(58)
  expect(opciones.map((envio) => totalConEnvio(lineas, envio))).toEqual([34200, 37600, 38200])
})

test('cada pedido tiene su número y sobrevive a una recarga, solo en esta pestaña', async () => {
  const [envio] = await calcularEnvio(58)
  const pedido = crearPedido(lineas, envio!)
  expect(pedido.numero).toMatch(/^MG-[2-9A-Z]{8}$/)
  expect(crearPedido(lineas, envio!).numero).not.toBe(pedido.numero)

  almacenPedido.guardar(pedido)
  almacenPedido.recargar()
  expect(almacenPedido.leer()).toEqual(pedido)
  expect(localStorage).toHaveLength(0)
})

test.each(['{', 'null', '3', '{}', '{"numero":"MG-1","lineas":[null],"envio":{}}', '{"numero":"MG-1","lineas":[]}'])(
  'un pedido guardado que no se entiende (%s) se descarta',
  (texto) => {
    sessionStorage.setItem('magnesia:pedido', texto)
    almacenPedido.recargar()
    expect(almacenPedido.leer()).toBeNull()
  },
)
