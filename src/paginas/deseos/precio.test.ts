import { expect, test } from 'vitest'
import { buscarProducto, type Producto } from '../../productos'
import { precioDesde } from './precio'

const disco = buscarProducto('disco-olimpico-goma')!

test('sin variante elegida es el más bajo, y avisa de que cambia', () => {
  expect(precioDesde(disco)).toEqual({ precio: 3400, varia: true })
  expect(precioDesde(disco, '25kg')).toEqual({ precio: 10900, varia: false })
  expect(precioDesde(buscarProducto('barra-z')!)).toEqual({ precio: 7900, varia: false })
})

test('no anuncia el precio de una variante agotada mientras quede otra', () => {
  const con = (existencias: number): Producto => ({
    ...disco,
    variantes: [
      { id: 'a', nombre: 'A', precio: 1000, existencias: 0 },
      { id: 'b', nombre: 'B', precio: 2000, existencias },
    ],
  })
  expect(precioDesde(con(3))).toEqual({ precio: 2000, varia: true })
  expect(precioDesde(con(0))).toEqual({ precio: 1000, varia: true })
})
