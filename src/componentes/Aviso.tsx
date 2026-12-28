import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { ASIENTA } from '../estilos/movimiento'
import estilos from './Aviso.module.css'

type Props = {
  titulo: string
  children: ReactNode
  /** Enlaces con la clase `boton`: qué puede hacer la persona ahora. */
  acciones: ReactNode
}

/** Página sin contenido propio: provisional, vacía, no encontrada o con error. La barra está sin cargar. */
export function Aviso({ titulo, children, acciones }: Props) {
  const quieto = useReducedMotion()
  return (
    <div className={`contenido ${estilos.aviso}`}>
      <h1>{titulo}</h1>
      <motion.div
        aria-hidden
        className={estilos.barra}
        initial={quieto ? false : { x: '-40%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.5, ease: ASIENTA }}
      />
      <div className={estilos.texto}>{children}</div>
      <div className={estilos.acciones}>{acciones}</div>
    </div>
  )
}
