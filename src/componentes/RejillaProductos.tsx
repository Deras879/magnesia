import type { Producto } from '../productos'
import estilos from './RejillaProductos.module.css'
import { TarjetaProducto } from './TarjetaProducto'

/** Lista de tarjetas: una por fila en móvil, dos en tableta y tres o cuatro en escritorio. */
export function RejillaProductos({ productos }: { productos: readonly Producto[] }) {
  return (
    <ul className={estilos.rejilla}>
      {productos.map((producto) => (
        <li key={producto.id}>
          <TarjetaProducto producto={producto} />
        </li>
      ))}
    </ul>
  )
}
