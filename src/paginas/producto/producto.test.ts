import { expect, test } from 'vitest'
import { ajustarCantidad } from '../../componentes/cantidad'
import { buscarProducto } from '../../productos'
import { leerVariante } from './variante'

test.each([
  // pedida, existencias, llevas → cantidad, motivo
  [3, 8, 0, 3, undefined],
  [8, 8, 0, 8, undefined],
  [9, 8, 0, 8, 'Solo hay 8.'],
  [4, 8, 5, 3, 'Solo hay 8 y ya llevas 5.'],
  [1, 8, 8, 1, undefined],
  [2, 8, 8, 1, 'Ya las llevas todas.'],
  [2, 1, 1, 1, 'Ya llevas la única.'],
  [0, 8, 0, 1, 'Lo mínimo es 1.'],
  [null, 8, 0, 1, undefined],
])('pedir %s con %s existencias y %s en el carrito deja %s', (pedida, existencias, llevas, cantidad, motivo) => {
  const resultado = ajustarCantidad(pedida, existencias, llevas)
  expect(resultado.cantidad).toBe(cantidad)
  expect(resultado.motivo).toBe(motivo)
})

test('la variante sale de la dirección y, si no vale, es la primera que se puede comprar', () => {
  const disco = buscarProducto('disco-olimpico-goma')!
  const leer = (consulta: string) => leerVariante(disco, new URLSearchParams(consulta))
  expect(leer('variante=20kg')).toBe('20kg')
  expect(leer('variante=15kg')).toBe('15kg')
  expect(leer('variante=99kg')).toBe('5kg')
  expect(leer('variante=')).toBe('5kg')
  expect(leer('')).toBe('5kg')
  expect(leerVariante(buscarProducto('barra-z')!, new URLSearchParams('variante=20kg'))).toBeUndefined()
})
