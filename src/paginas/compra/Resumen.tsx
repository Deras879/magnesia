import { ImagenProducto } from '../../componentes/ImagenProducto'
import { buscarProducto } from '../../productos'
import { formatearPrecio } from '../../tienda/formato'
import estilos from './Compra.module.css'
import { totalConEnvio, totalProductos, type LineaPedido, type Pedido } from './pedido'

/** Lo que se compra y la cuenta. Sin `envio` todavía no hay total. */
export function Resumen({ lineas, envio }: { lineas: readonly LineaPedido[]; envio?: Pedido['envio'] }) {
  const total = envio && formatearPrecio(totalConEnvio(lineas, envio))
  return (
    <>
      <ul role="list" aria-label="Productos del pedido" className={estilos.lineas}>
        {lineas.map(({ id, variante, nombre, cantidad, subtotal }) => {
          const producto = buscarProducto(id)
          return (
            <li key={`${id}:${variante}`}>
              <span className={estilos.miniatura}>{producto && <ImagenProducto producto={producto} decorativa />}</span>
              <span>
                {/* El número no se separa de «kg» al partir la línea. */}
                {nombre.replace(/ kg$/, '\u00a0kg')}{' '}
                <span className={estilos.menor}>{cantidad === 1 ? '1 unidad' : `${cantidad} unidades`}</span>
              </span>{' '}
              <span className={estilos.importe}>{formatearPrecio(subtotal)}</span>
            </li>
          )
        })}
      </ul>
      <dl className={estilos.cuenta}>
        <div>
          <dt>Productos</dt>
          <dd>{formatearPrecio(totalProductos(lineas))}</dd>
        </div>
        <div>
          <dt>Envío{envio && ` (${envio.nombre.toLowerCase()})`}</dt>
          {/* La clave repite la animación cuando cambia el dato. */}
          <dd key={envio?.precio}>{envio ? formatearPrecio(envio.precio) : 'Sin calcular'}</dd>
        </div>
        <div className={estilos.total}>
          <dt>Total</dt>
          <dd key={total}>{total ?? '…'}</dd>
        </div>
      </dl>
    </>
  )
}
