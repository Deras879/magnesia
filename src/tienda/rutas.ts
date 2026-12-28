import type { CategoriaId } from '../productos'

/** Las direcciones de la tienda. Enlaza siempre con esto, no con textos sueltos. */
export const rutas = {
  portada: '/',
  catalogo: '/catalogo',
  categoria: (id: CategoriaId) => `/catalogo?categoria=${id}`,
  producto: (id: string, variante?: string) =>
    `/producto/${id}${variante ? `?variante=${encodeURIComponent(variante)}` : ''}`,
  carrito: '/carrito',
  deseos: '/deseos',
  compra: '/compra',
  pedido: '/compra/pedido',
}
