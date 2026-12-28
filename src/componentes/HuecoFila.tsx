import { motion, useIsPresent, useReducedMotion } from 'motion/react'
import type { ReactNode, Ref } from 'react'
import { ASIENTA } from '../estilos/movimiento'

type Props = {
  /** Aparece con la página ya abierta. Lo que había al llegar entra con ella, no por su cuenta. */
  llega: boolean
  children: ReactNode
  ref?: Ref<HTMLLIElement>
}

/** El `<li>` de una lista por filas, dentro de `AnimatePresence`: al salir uno, los demás cierran el hueco. */
export function HuecoFila({ llega, children, ref }: Props) {
  const sigue = useIsPresent()
  const quieto = useReducedMotion()
  return (
    <motion.li
      ref={ref}
      inert={!sigue}
      layout="position"
      initial={llega && { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: quieto ? 0 : 0.14 } }}
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      {children}
    </motion.li>
  )
}
