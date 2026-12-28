import type { ReactNode } from 'react'
import estilos from './Aviso.module.css'
import { BarraVacia } from './BarraVacia'

type Props = {
  titulo: string
  children: ReactNode
  /** Enlaces con la clase `boton`: qué puede hacer la persona ahora. */
  acciones: ReactNode
}

/** Página sin contenido propio: provisional, vacía, no encontrada o con error. La barra está sin cargar. */
export function Aviso({ titulo, children, acciones }: Props) {
  return (
    <div className={`contenido ${estilos.aviso}`}>
      <h1>{titulo}</h1>
      <BarraVacia />
      <div className={estilos.texto}>{children}</div>
      <div className={estilos.acciones}>{acciones}</div>
    </div>
  )
}
