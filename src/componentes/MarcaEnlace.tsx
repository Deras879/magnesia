import { animate, useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { DISCO } from '../estilos/movimiento'

/** Dónde estaba la marca que se acaba de quitar. Solo vale mientras se pone la nueva. */
let anterior: DOMRect | undefined

/**
 * El fondo del enlace activo de la cabecera. Al cambiar de página se desliza desde donde estaba el otro.
 * No usa `layoutId` porque Motion mide respecto a la página, y al navegar cambia también la altura a la que está:
 * la marca se saldría de la cabecera. Aquí solo cuenta lo ancho.
 */
export function MarcaEnlace({ className }: { className?: string }) {
  const marca = useRef<HTMLSpanElement>(null)
  const quieto = useReducedMotion()
  useLayoutEffect(() => {
    const elemento = marca.current!
    const desde = anterior
    const hasta = elemento.getBoundingClientRect()
    let llegada: ReturnType<typeof animate> | undefined
    if (desde && !quieto) {
      const x = desde.left - hasta.left
      const scaleX = desde.width / hasta.width
      elemento.style.transformOrigin = '0 50%'
      // `animate` empieza en el fotograma siguiente: sin esto, el primero ya la enseñaría en su sitio.
      elemento.style.transform = `translateX(${x}px) scaleX(${scaleX})`
      llegada = animate(elemento, { x: [x, 0], scaleX: [scaleX, 1] }, DISCO)
    }
    return () => {
      // A medio camino también: la siguiente sale desde donde se ve esta.
      anterior = elemento.getBoundingClientRect()
      queueMicrotask(() => (anterior = undefined))
      llegada?.stop()
      elemento.style.transform = ''
    }
  }, [quieto])
  return <span ref={marca} className={className} />
}