import { dibujos } from '../productos/dibujos'
import type { ProductoId } from '../productos/datos'
import type { Producto } from '../productos'
import estilos from './ImagenProducto.module.css'

type Props = {
  producto: Producto
  /** Quítala de los lectores de pantalla cuando el nombre ya está escrito al lado. */
  decorativa?: boolean
  className?: string
}

/** Cuadrada: ocupa el ancho que se le dé, desde una miniatura hasta media pantalla. */
export function ImagenProducto({ producto, decorativa = false, className = '' }: Props) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={`${estilos.imagen} ${className}`}
      style={{ '--tono': `var(--cat-${producto.categoria})` } as React.CSSProperties}
      {...(decorativa ? { 'aria-hidden': true } : { role: 'img', 'aria-label': producto.nombre })}
    >
      {dibujos[producto.id as ProductoId]}
    </svg>
  )
}
