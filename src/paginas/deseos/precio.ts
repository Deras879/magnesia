import { articuloDe, type Producto } from '../../productos'

/**
 * El precio de lo elegido. Sin variante elegida, el más bajo de las que se pueden comprar (o de todas, si no queda
 * ninguna) y si alguna cuesta otra cosa.
 */
export function precioDesde(producto: Producto, varianteId?: string) {
  const articulo = articuloDe(producto, varianteId)
  if (articulo) return { precio: articulo.precio, varia: false }
  const articulos = producto.variantes!.map(({ id }) => articuloDe(producto, id)!)
  const quedan = articulos.filter(({ existencias }) => existencias > 0)
  const precio = Math.min(...(quedan.length > 0 ? quedan : articulos).map((a) => a.precio))
  return { precio, varia: articulos.some((a) => a.precio !== precio) }
}
