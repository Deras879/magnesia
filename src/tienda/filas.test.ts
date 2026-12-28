import { expect, test } from 'vitest'
import { calcularCarrito, type Linea } from './carrito'
import { juntarFilas, sitioDe, type Quitada } from './filas'

const { lineas } = calcularCarrito([
  { id: 'disco-olimpico-goma', variante: '5kg', cantidad: 1 },
  { id: 'disco-olimpico-goma', variante: '10kg', cantidad: 1 },
  { id: 'disco-olimpico-goma', variante: '20kg', cantidad: 1 },
  { id: 'barra-z', cantidad: 1 },
])
const claves = lineas.map(({ clave }) => clave)

/** Quita las líneas en ese orden, como lo hace la página. */
function quitar(orden: number[]) {
  let quedan = lineas
  let quitadas: Quitada<Linea>[] = []
  for (const i of orden) {
    const antes = juntarFilas(quedan, quitadas).map((fila) => fila.linea.clave)
    quitadas = [...quitadas, { linea: lineas[i]!, delante: antes.slice(0, antes.indexOf(claves[i]!)) }]
    quedan = quedan.filter((linea) => linea !== lineas[i])
  }
  return { quedan, quitadas }
}

function ordenes(resto: number[]): number[][] {
  return [[], ...resto.flatMap((i) => ordenes(resto.filter((j) => j !== i)).map((orden) => [i, ...orden]))]
}

test('se quite lo que se quite y en el orden que sea, cada fila sigue en su hueco', () => {
  for (const orden of ordenes([0, 1, 2, 3])) {
    const { quedan, quitadas } = quitar(orden)
    const filas = juntarFilas(quedan, quitadas)
    expect(filas.map((fila) => fila.linea.clave), `quitando ${orden}`).toEqual(claves)
    expect(filas.filter((fila) => fila.quitada)).toHaveLength(orden.length)
  }
})

test('el sitio al que vuelve no cuenta lo que también está quitado', () => {
  const { quedan, quitadas } = quitar([0, 2])
  const filas = juntarFilas(quedan, quitadas)
  expect(sitioDe(filas, claves[0]!)).toBe(0)
  expect(sitioDe(filas, claves[2]!)).toBe(1)
})

test('lo que llega de otra pestaña va al final', () => {
  const { quedan, quitadas } = quitar([1])
  const nueva = calcularCarrito([{ id: 'comba-cable', cantidad: 1 }]).lineas
  const filas = juntarFilas([...quedan, ...nueva], quitadas)
  expect(filas.map((fila) => fila.linea.clave)).toEqual([...claves, 'comba-cable'])
})
