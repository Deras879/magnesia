import { useMemo } from 'react'
import { articuloDe, buscarProducto, type Articulo } from '../productos'
import { crearAlmacen } from './almacen'

/** Lo que se guarda: nunca precios ni nombres, que salen siempre de los productos. */
export type LineaGuardada = { id: string; variante?: string; cantidad: number }

export type Linea = Articulo & {
  /** Identifica la línea en listas de React. */
  clave: string
  cantidad: number
  /** En céntimos. */
  subtotal: number
}

/** «Disco olímpico de goma, 20 kg» */
export const nombreDe = ({ producto, variante }: Articulo) =>
  variante ? `${producto.nombre}, ${variante.nombre}` : producto.nombre

export type Resultado =
  | { ok: true; cantidad: number }
  | { ok: false; motivo: 'agotado' | 'sin-existencias' | 'no-existe' | 'cantidad-no-valida' }

function buscarArticulo(id: string, variante?: string) {
  const producto = buscarProducto(id)
  return producto && articuloDe(producto, variante)
}

const esLinea = (linea: LineaGuardada, id: string, variante?: string) =>
  linea.id === id && linea.variante === variante

/** Descarta lo que no se entiende o ya no se vende y recorta lo que pase de las existencias. */
function validar(dato: unknown): LineaGuardada[] {
  if (!Array.isArray(dato)) return []
  const lineas: LineaGuardada[] = []
  for (const cruda of dato as unknown[]) {
    if (typeof cruda !== 'object' || cruda === null) continue
    const { id, variante, cantidad } = cruda as Record<string, unknown>
    if (typeof id !== 'string' || (variante !== undefined && typeof variante !== 'string')) continue
    if (typeof cantidad !== 'number' || !Number.isInteger(cantidad) || cantidad < 1) continue
    const articulo = buscarArticulo(id, variante)
    if (!articulo || articulo.existencias === 0) continue
    if (lineas.some((linea) => esLinea(linea, id, variante))) continue
    lineas.push({ id, variante, cantidad: Math.min(cantidad, articulo.existencias) })
  }
  return lineas
}

export const almacenCarrito = crearAlmacen('magnesia:carrito', validar)

const cantidadEn = (lineas: LineaGuardada[], id: string, variante?: string) =>
  lineas.find((linea) => esLinea(linea, id, variante))?.cantidad ?? 0

/** Suma unidades. Si no caben todas en las existencias, no añade ninguna. */
export function anadirAlCarrito(id: string, variante?: string, cantidad = 1): Resultado {
  if (!Number.isInteger(cantidad) || cantidad < 1) return { ok: false, motivo: 'cantidad-no-valida' }
  return cambiarCantidad(id, variante, cantidadEn(almacenCarrito.leer(), id, variante) + cantidad)
}

/** Fija la cantidad exacta de una línea y la crea si no estaba. Con 0 la quita. */
export function cambiarCantidad(id: string, variante: string | undefined, cantidad: number): Resultado {
  if (!Number.isInteger(cantidad) || cantidad < 0) return { ok: false, motivo: 'cantidad-no-valida' }
  if (cantidad === 0) {
    quitarDelCarrito(id, variante)
    return { ok: true, cantidad: 0 }
  }
  const articulo = buscarArticulo(id, variante)
  if (!articulo) return { ok: false, motivo: 'no-existe' }
  if (articulo.existencias === 0) return { ok: false, motivo: 'agotado' }
  if (cantidad > articulo.existencias) return { ok: false, motivo: 'sin-existencias' }

  const lineas = almacenCarrito.leer()
  const existe = lineas.some((linea) => esLinea(linea, id, variante))
  almacenCarrito.guardar(
    existe
      ? lineas.map((linea) => (esLinea(linea, id, variante) ? { ...linea, cantidad } : linea))
      : [...lineas, { id, variante, cantidad }],
  )
  return { ok: true, cantidad }
}

export function quitarDelCarrito(id: string, variante?: string) {
  almacenCarrito.guardar(almacenCarrito.leer().filter((linea) => !esLinea(linea, id, variante)))
}

/** Deshace un «quitar»: la línea vuelve con su cantidad y a su sitio. Si ya está otra vez, no la toca. */
export function devolverAlCarrito({ id, variante, cantidad }: LineaGuardada, sitio: number) {
  const lineas = almacenCarrito.leer()
  if (lineas.some((linea) => esLinea(linea, id, variante))) return
  almacenCarrito.guardar([...lineas.slice(0, sitio), { id, variante, cantidad }, ...lineas.slice(sitio)])
}

export const vaciarCarrito = () => almacenCarrito.guardar([])

export function calcularCarrito(guardadas: LineaGuardada[]) {
  const lineas = guardadas.flatMap(({ id, variante, cantidad }): Linea[] => {
    const articulo = buscarArticulo(id, variante)
    if (!articulo) return []
    const clave = variante ? `${id}:${variante}` : id
    return [{ ...articulo, clave, cantidad, subtotal: articulo.precio * cantidad }]
  })
  return {
    lineas,
    unidades: lineas.reduce((suma, linea) => suma + linea.cantidad, 0),
    /** En céntimos. */
    total: lineas.reduce((suma, linea) => suma + linea.subtotal, 0),
  }
}

/** Las líneas del carrito con sus productos, las unidades y el total. */
export function useCarrito() {
  const guardadas = almacenCarrito.useValor()
  return useMemo(() => calcularCarrito(guardadas), [guardadas])
}

/** Unidades en el carrito de un producto y variante concretos. */
export const useCantidadEnCarrito = (id: string, variante?: string) =>
  cantidadEn(almacenCarrito.useValor(), id, variante)
