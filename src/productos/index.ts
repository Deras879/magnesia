import { categorias } from './categorias'
import { fichas, type Ficha } from './datos'
import type { Articulo, Categoria, CategoriaId, Producto } from './tipos'

export { categorias }
export type { Articulo, Categoria, CategoriaId, Producto, Variante } from './tipos'

const conExistencias = (ficha: Ficha): Producto =>
  ficha.variantes
    ? { ...ficha, existencias: ficha.variantes.reduce((suma, v) => suma + v.existencias, 0) }
    : ficha

export const productos: readonly Producto[] = fichas.map(conExistencias)

const porId = new Map(productos.map((producto) => [producto.id, producto]))

export const buscarProducto = (id: string | undefined): Producto | undefined =>
  id === undefined ? undefined : porId.get(id)

export const buscarCategoria = (id: string | null | undefined): Categoria | undefined =>
  categorias.find((categoria) => categoria.id === id)

export const productosDe = (categoria: CategoriaId): Producto[] =>
  productos.filter((producto) => producto.categoria === categoria)

/**
 * El producto con su variante aplicada. Devuelve `undefined` si la variante no existe,
 * si falta en un producto que la necesita o si sobra en uno que no tiene.
 */
export function articuloDe(producto: Producto, varianteId?: string): Articulo | undefined {
  const variante = producto.variantes?.find((v) => v.id === varianteId)
  if (producto.variantes ? !variante : varianteId !== undefined) return undefined
  return {
    producto,
    variante,
    precio: variante?.precio ?? producto.precio,
    existencias: variante?.existencias ?? producto.existencias,
    pesoKg: variante?.pesoKg ?? producto.pesoKg,
    medidas: variante?.medidas ?? producto.medidas,
  }
}

/** La primera variante que se puede comprar, o la primera si están todas agotadas. */
export const varianteInicial = (producto: Producto): string | undefined =>
  (producto.variantes?.find((v) => v.existencias > 0) ?? producto.variantes?.[0])?.id
