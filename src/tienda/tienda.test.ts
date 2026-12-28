import { beforeEach, expect, test, vi } from 'vitest'
import {
  almacenCarrito,
  anadirAlCarrito,
  calcularCarrito,
  cambiarCantidad,
  devolverAlCarrito,
  quitarDelCarrito,
  vaciarCarrito,
} from './carrito'
import { almacenDeseos, devolverDeseo, guardarDeseo, quitarDeseo } from './deseos'
import { formatearPeso, formatearPrecio } from './formato'

const carrito = () => calcularCarrito(almacenCarrito.leer())
const guardado = (clave: string) => JSON.parse(localStorage.getItem(clave) ?? 'null') as unknown

beforeEach(() => {
  localStorage.clear()
  almacenCarrito.recargar()
  almacenDeseos.recargar()
})

test('añade, acumula y separa por variante', () => {
  expect(anadirAlCarrito('barra-z')).toEqual({ ok: true, cantidad: 1 })
  expect(anadirAlCarrito('barra-z', undefined, 2)).toEqual({ ok: true, cantidad: 3 })
  anadirAlCarrito('disco-olimpico-goma', '20kg', 2)
  anadirAlCarrito('disco-olimpico-goma', '25kg')

  expect(carrito().lineas.map((l) => [l.clave, l.cantidad, l.subtotal])).toEqual([
    ['barra-z', 3, 23700],
    ['disco-olimpico-goma:20kg', 2, 17800],
    ['disco-olimpico-goma:25kg', 1, 10900],
  ])
  expect(carrito()).toMatchObject({ unidades: 6, total: 52400 })
})

test('no pasa de las existencias ni añade agotados', () => {
  expect(anadirAlCarrito('disco-olimpico-goma', '25kg', 4)).toEqual({ ok: true, cantidad: 4 })
  expect(anadirAlCarrito('disco-olimpico-goma', '25kg')).toEqual({ ok: false, motivo: 'sin-existencias' })
  expect(cambiarCantidad('barra-z', undefined, 10)).toEqual({ ok: false, motivo: 'sin-existencias' })
  expect(anadirAlCarrito('barra-hexagonal')).toEqual({ ok: false, motivo: 'agotado' })
  expect(anadirAlCarrito('disco-olimpico-goma', '15kg')).toEqual({ ok: false, motivo: 'agotado' })
  expect(carrito().unidades).toBe(4)
})

test('rechaza productos, variantes y cantidades que no existen', () => {
  expect(anadirAlCarrito('no-existe')).toEqual({ ok: false, motivo: 'no-existe' })
  expect(anadirAlCarrito('disco-olimpico-goma')).toEqual({ ok: false, motivo: 'no-existe' })
  for (const cantidad of [0, -1, 1.5, NaN]) {
    expect(anadirAlCarrito('barra-z', undefined, cantidad).ok).toBe(false)
  }
  expect(cambiarCantidad('barra-z', undefined, -1).ok).toBe(false)
  expect(carrito().lineas).toEqual([])
})

test('cambia la cantidad, quita y vacía', () => {
  anadirAlCarrito('barra-z', undefined, 5)
  anadirAlCarrito('comba-cable')
  anadirAlCarrito('banco-plano')
  cambiarCantidad('barra-z', undefined, 2)
  expect(carrito().unidades).toBe(4)
  cambiarCantidad('barra-z', undefined, 0)
  quitarDelCarrito('comba-cable')
  expect(carrito().lineas.map((l) => l.clave)).toEqual(['banco-plano'])
  vaciarCarrito()
  expect(carrito()).toEqual({ lineas: [], unidades: 0, total: 0 })
})

test('lo devuelto vuelve a su sitio con su cantidad, y no pisa lo que ya está', () => {
  anadirAlCarrito('disco-olimpico-goma', '20kg', 2)
  anadirAlCarrito('disco-olimpico-goma', '25kg', 3)
  anadirAlCarrito('comba-cable')
  const antes = almacenCarrito.leer()
  quitarDelCarrito('disco-olimpico-goma', '25kg')
  devolverAlCarrito({ id: 'disco-olimpico-goma', variante: '25kg', cantidad: 3 }, 1)
  expect(almacenCarrito.leer()).toEqual(antes)
  devolverAlCarrito({ id: 'disco-olimpico-goma', variante: '25kg', cantidad: 1 }, 0)
  expect(almacenCarrito.leer()).toEqual(antes)
})

test('persiste el carrito y los deseos', () => {
  anadirAlCarrito('disco-olimpico-goma', '20kg', 2)
  guardarDeseo('barra-z')
  almacenCarrito.recargar()
  almacenDeseos.recargar()
  expect(carrito().unidades).toBe(2)
  expect(almacenDeseos.leer()).toEqual(['barra-z'])
})

test('recoge los cambios de otra pestaña', () => {
  localStorage.setItem('magnesia:carrito', JSON.stringify([{ id: 'barra-z', cantidad: 2 }]))
  window.dispatchEvent(new StorageEvent('storage', { key: 'magnesia:carrito' }))
  expect(carrito().unidades).toBe(2)
})

test.each(['{roto', 'null', '7', '"texto"', '{}', '[null, 3, "x", [], {}]', '[{"id":"barra-z"}]'])(
  'un guardado corrupto (%s) deja la tienda vacía',
  (texto) => {
    localStorage.setItem('magnesia:carrito', texto)
    localStorage.setItem('magnesia:deseos', texto)
    almacenCarrito.recargar()
    almacenDeseos.recargar()
    expect(carrito().unidades).toBe(0)
    expect(almacenDeseos.leer()).toEqual([])
    expect(anadirAlCarrito('barra-z').ok).toBe(true)
  },
)

test('conserva lo válido y descarta o recorta lo demás', () => {
  localStorage.setItem(
    'magnesia:carrito',
    JSON.stringify([
      { id: 'producto-retirado', cantidad: 1 },
      { id: 'disco-olimpico-goma', variante: '99kg', cantidad: 1 },
      { id: 'barra-hexagonal', cantidad: 1 },
      { id: 'barra-z', cantidad: -2 },
      { id: 'barra-z', cantidad: 500 },
      { id: 'barra-z', cantidad: 1 },
    ]),
  )
  localStorage.setItem('magnesia:deseos', JSON.stringify(['producto-retirado', 'barra-z', 'barra-z']))
  almacenCarrito.recargar()
  almacenDeseos.recargar()
  expect(carrito().lineas.map((l) => [l.clave, l.cantidad])).toEqual([['barra-z', 9]])
  expect(almacenDeseos.leer()).toEqual(['barra-z'])
})

test('sigue funcionando si el navegador no deja guardar', () => {
  const espia = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('sin espacio')
  })
  expect(anadirAlCarrito('barra-z').ok).toBe(true)
  expect(carrito().unidades).toBe(1)
  espia.mockRestore()
})

test('guarda deseos sin repetir y los quita', () => {
  guardarDeseo('barra-z')
  guardarDeseo('barra-z')
  guardarDeseo('no-existe')
  guardarDeseo('barra-hexagonal')
  expect(guardado('magnesia:deseos')).toEqual(['barra-z', 'barra-hexagonal'])
  quitarDeseo('barra-z')
  expect(guardado('magnesia:deseos')).toEqual(['barra-hexagonal'])
})

test('un deseo devuelto vuelve a su sitio, y no se mueve si ya está', () => {
  for (const id of ['barra-z', 'comba-cable', 'banco-plano']) guardarDeseo(id)
  quitarDeseo('comba-cable')
  devolverDeseo('comba-cable', 1)
  expect(almacenDeseos.leer()).toEqual(['barra-z', 'comba-cable', 'banco-plano'])
  devolverDeseo('comba-cable', 0)
  expect(almacenDeseos.leer()).toEqual(['barra-z', 'comba-cable', 'banco-plano'])
})

test('da formato a precios y pesos', () => {
  expect(formatearPrecio(12900)).toBe('$129.00')
  expect(formatearPrecio(123456)).toBe('$1,234.56')
  expect(formatearPeso(0.45)).toBe('0.45 kg')
})
