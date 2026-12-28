import { crearAlmacen } from '../../tienda/almacen'
import { nombreDe, type Linea, type LineaGuardada } from '../../tienda/carrito'
import type { OpcionEnvio } from './envio'

/** A diferencia del carrito, guarda nombres y precios: son los del momento de la compra. */
export type LineaPedido = LineaGuardada & { nombre: string; subtotal: number }

/** Sin datos de entrega, a propósito: no se guardan. */
export type Pedido = {
  numero: string
  lineas: LineaPedido[]
  envio: Omit<OpcionEnvio, 'id'>
}

type ConSubtotal = Pick<LineaPedido, 'subtotal'>

/** En céntimos. */
export const totalProductos = (lineas: readonly ConSubtotal[]) =>
  lineas.reduce((suma, linea) => suma + linea.subtotal, 0)

/** Productos más envío, en céntimos. La página, el cobro y la confirmación usan esta misma cuenta. */
export const totalConEnvio = (lineas: readonly ConSubtotal[], envio: Pick<OpcionEnvio, 'precio'>) =>
  totalProductos(lineas) + envio.precio

/** Sin 0, O, 1, I ni L, que se confunden al leerlos. */
const SIGNOS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

const numeroNuevo = () =>
  `MG-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => SIGNOS[n % SIGNOS.length]).join('')}`

export const lineasDePedido = (lineas: readonly Linea[]): LineaPedido[] =>
  lineas.map((linea) => ({
    id: linea.producto.id,
    variante: linea.variante?.id,
    cantidad: linea.cantidad,
    nombre: nombreDe(linea),
    subtotal: linea.subtotal,
  }))

export const crearPedido = (lineas: LineaPedido[], { nombre, detalle, precio }: OpcionEnvio): Pedido => ({
  numero: numeroNuevo(),
  lineas,
  envio: { nombre, detalle, precio },
})

const esTexto = (dato: unknown) => typeof dato === 'string'
const esEntero = (dato: unknown) => Number.isInteger(dato) && (dato as number) >= 0

function validar(dato: unknown): Pedido | null {
  const { numero, lineas, envio } = (dato ?? {}) as Partial<Pedido>
  const vale =
    esTexto(numero) &&
    Array.isArray(lineas) &&
    lineas.every(
      (linea: Partial<LineaPedido> | null) =>
        linea && esTexto(linea.id) && esTexto(linea.nombre) && esEntero(linea.cantidad) && esEntero(linea.subtotal),
    ) &&
    esTexto(envio?.nombre) &&
    esTexto(envio?.detalle) &&
    esEntero(envio?.precio)
  return vale ? (dato as Pedido) : null
}

/** El último pedido de esta pestaña, para poder recargar la confirmación. */
export const almacenPedido = crearAlmacen('magnesia:pedido', validar, () => sessionStorage)
