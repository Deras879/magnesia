import { motion, useReducedMotion } from 'motion/react'
import { ASIENTA } from '../estilos/movimiento'
import estilos from './BarraVacia.module.css'

/** La barra sin cargar, para donde no hay nada que enseñar. Entra por la izquierda de la pantalla. */
export function BarraVacia() {
  const quieto = useReducedMotion()
  return (
    <motion.div
      aria-hidden
      className={estilos.barra}
      initial={quieto ? false : { x: '-40%' }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: ASIENTA }}
    />
  )
}
