import { expect, test } from 'vitest'
import { articuloDe, buscarProducto, categorias, productos, productosDe, varianteInicial } from '.'
import { dibujos } from './dibujos'

const entero = (n: number, minimo: number) => Number.isInteger(n) && n >= minimo

test('hay entre 20 y 24 productos y ninguna categoría vacía', () => {
  expect(productos.length).toBeGreaterThanOrEqual(20)
  expect(productos.length).toBeLessThanOrEqual(24)
  expect(categorias.length).toBeGreaterThanOrEqual(5)
  expect(categorias.length).toBeLessThanOrEqual(6)
  for (const categoria of categorias) expect(productosDe(categoria.id)).not.toHaveLength(0)
})

test('los identificadores sirven para la URL y no se repiten', () => {
  const ids = productos.map((producto) => producto.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
})

test.each(productos.map((producto) => [producto.id, producto] as const))('%s tiene datos válidos', (_, producto) => {
  for (const campo of ['nombre', 'marca', 'descripcion', 'medidas'] as const) {
    expect(producto[campo].trim(), campo).not.toBe('')
  }
  expect(categorias.map((categoria) => categoria.id)).toContain(producto.categoria)
  expect(entero(producto.precio, 1), 'precio').toBe(true)
  expect(entero(producto.existencias, 0), 'existencias').toBe(true)
  expect(producto.pesoKg).toBeGreaterThan(0)

  const { variantes } = producto
  if (!variantes) return
  expect(producto.opcion).toBeTruthy()
  expect(variantes.length).toBeGreaterThan(1)
  expect(new Set(variantes.map((v) => v.id)).size).toBe(variantes.length)
  expect(producto.existencias).toBe(variantes.reduce((suma, v) => suma + v.existencias, 0))
  for (const variante of variantes) {
    const articulo = articuloDe(producto, variante.id)!
    expect(entero(articulo.precio, 1), `precio de ${variante.id}`).toBe(true)
    expect(entero(articulo.existencias, 0), `existencias de ${variante.id}`).toBe(true)
    expect(articulo.pesoKg).toBeGreaterThan(0)
  }
})

test('hay algún producto agotado y alguna variante agotada en un producto disponible', () => {
  expect(productos.some((p) => p.existencias === 0)).toBe(true)
  expect(productos.some((p) => p.existencias > 0 && p.variantes?.some((v) => v.existencias === 0))).toBe(true)
})

test('cada producto tiene su dibujo, y no hay dos iguales', () => {
  expect(Object.keys(dibujos).sort()).toEqual(productos.map((p) => p.id).sort())
  expect(new Set(Object.values(dibujos)).size).toBe(productos.length)
})

test('una variante puede cambiar precio y existencias', () => {
  const disco = buscarProducto('disco-olimpico-goma')!
  expect(articuloDe(disco, '25kg')).toMatchObject({ precio: 10900, existencias: 4, pesoKg: 25 })
  expect(articuloDe(disco, '20kg')).toMatchObject({ precio: disco.precio, existencias: 10 })
  expect(varianteInicial(disco)).toBe('5kg')
})

test('no hay artículo si la variante falta, sobra o no existe', () => {
  const disco = buscarProducto('disco-olimpico-goma')!
  const barra = buscarProducto('barra-z')!
  expect(articuloDe(disco)).toBeUndefined()
  expect(articuloDe(disco, '99kg')).toBeUndefined()
  expect(articuloDe(barra, '20kg')).toBeUndefined()
  expect(articuloDe(barra)?.precio).toBe(barra.precio)
})
