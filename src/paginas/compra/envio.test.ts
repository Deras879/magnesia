import { expect, test } from 'vitest'
import { calcularCarrito } from '../../tienda/carrito'
import { calcularEnvio, pesoDe } from './envio'
import { servicios, tramos } from './tarifas'

const pesoDeCarrito = (...lineas: Parameters<typeof calcularCarrito>[0]) => pesoDe(calcularCarrito(lineas).lineas)
const preciosA = async (pesoKg: number) => (await calcularEnvio(pesoKg)).map(({ precio }) => precio)

test('la tabla va de menos a más peso, y a más peso todos los envíos suben', () => {
  expect(tramos.at(-1)!.hastaKg).toBe(Infinity)
  tramos.slice(1).forEach((tramo, i) => {
    expect(tramo.hastaKg).toBeGreaterThan(tramos[i]!.hastaKg)
    for (const { id } of servicios) expect(tramo.precios[id]).toBeGreaterThan(tramos[i]!.precios[id])
  })
})

test.each([
  [0.2, [600, 1100, 1600]],
  [5, [600, 1100, 1600]],
  [5.001, [1200, 2100, 2700]],
  [20, [1200, 2100, 2700]],
  [20.001, [2400, 4200, 4800]],
  [50, [2400, 4200, 4800]],
  [50.001, [4500, 7900, 8500]],
  [100, [4500, 7900, 8500]],
  [100.001, [8900, 15900, 16900]],
  [250, [8900, 15900, 16900]],
  [250.001, [17900, 31900, 33900]],
  [4000, [17900, 31900, 33900]],
])('con %s kg, estándar, rápido y dentro de casa cuestan %j', async (pesoKg, precios) => {
  expect(await preciosA(pesoKg)).toEqual(precios)
})

test('el peso suma cada variante por su cantidad', () => {
  expect(
    pesoDeCarrito(
      { id: 'disco-olimpico-goma', variante: '20kg', cantidad: 2 },
      { id: 'disco-olimpico-goma', variante: '5kg', cantidad: 1 },
      { id: 'bloque-magnesia', cantidad: 3 },
    ),
  ).toBe(46.35)
})

test('un par pesa lo que sus dos mancuernas', () => {
  expect(pesoDeCarrito({ id: 'par-mancuernas-vinilo', variante: '3kg', cantidad: 1 })).toBe(6)
})

test('justo en el límite, los decimales no pasan el pedido al tramo siguiente', async () => {
  // Sin redondear, 1 × 0.2 + 12 × 0.4 da 5.000000000000001.
  const pesoKg = pesoDeCarrito({ id: 'comba-cable', cantidad: 1 }, { id: 'cierres-barra', cantidad: 12 })
  expect(pesoKg).toBe(5)
  expect(await preciosA(pesoKg)).toEqual([600, 1100, 1600])
})
