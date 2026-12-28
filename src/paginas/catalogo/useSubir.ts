import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { ASIENTA } from '../../estilos/movimiento'

/** El título nuevo sube a su sitio. El primero no: ya llega con la página. */
export function useSubir(titulo: string) {
  const elemento = useRef<HTMLHeadingElement>(null)
  const anterior = useRef(titulo)
  const quieto = useReducedMotion()
  useLayoutEffect(() => {
    if (anterior.current === titulo) return
    anterior.current = titulo
    if (quieto) return
    elemento.current?.animate([{ translate: '0 14px' }, { translate: '0 0' }], {
      duration: 360,
      easing: `cubic-bezier(${ASIENTA.join()})`,
    })
  }, [titulo, quieto])
  return elemento
}
