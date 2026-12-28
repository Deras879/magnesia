import type { Producto } from '../productos'
import { guardarDeseo, quitarDeseo, useEnDeseos } from '../tienda/deseos'
import estilos from './BotonGuardar.module.css'
import { IconoGuardar } from './IconoGuardar'

type Props = {
  producto: Producto
  /** Redondo y sin texto, para ponerlo sobre la imagen. */
  soloIcono?: boolean
}

/** Pone y quita un producto de la lista de deseos. */
export function BotonGuardar({ producto, soloIcono = false }: Props) {
  const guardado = useEnDeseos(producto.id)
  const texto = guardado ? 'Guardado' : 'Guardar'
  return (
    <button
      type="button"
      className={soloIcono ? estilos.icono : `boton boton--claro ${estilos.completo}`}
      aria-pressed={guardado}
      aria-label={`${texto}: ${producto.nombre}`}
      onClick={() => (guardado ? quitarDeseo : guardarDeseo)(producto.id)}
    >
      <IconoGuardar relleno={guardado} />
      {!soloIcono && texto}
    </button>
  )
}
