import { articuloDe, varianteInicial, type Producto } from '../../productos'

/** La variante de la dirección. Si falta o no existe, la primera que se puede comprar. */
export function leerVariante(producto: Producto, parametros: URLSearchParams): string | undefined {
  const pedida = parametros.get('variante')
  return pedida && articuloDe(producto, pedida) ? pedida : varianteInicial(producto)
}
