import type { ReactNode } from 'react'
import { BarraVacia } from './BarraVacia'
import estilos from './Vacio.module.css'

type Props = {
  titulo: string
  children: ReactNode
  /** Qué puede hacer la persona ahora, con la clase `boton`. */
  acciones: ReactNode
  /** Quítala si la página ya enseña la suya, como el carrito. */
  barra?: boolean
}

/** Un hueco vacío dentro de una página que tiene su propio `h1`. Para una página entera, `Aviso`. */
export function Vacio({ titulo, children, acciones, barra = true }: Props) {
  return (
    <div className={estilos.vacio}>
      {barra && (
        <div className={estilos.barra}>
          <BarraVacia />
        </div>
      )}
      <div className={estilos.texto}>
        <h2>{titulo}</h2>
        <p>{children}</p>
        <div className={estilos.acciones}>{acciones}</div>
      </div>
    </div>
  )
}
