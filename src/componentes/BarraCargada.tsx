import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { DISCO, turno } from '../estilos/movimiento'
import type { Linea } from '../tienda/carrito'
import estilos from './BarraCargada.module.css'
import { BarraVacia } from './BarraVacia'

/** Los que caben en la barra más ancha. En una estrecha, los que sobran no se ven. */
const CABEN = 25

type Props = {
  lineas: readonly Linea[]
  /** Con el cierre puesto: ya no se le añade nada. */
  cerrada?: boolean
}

/** La barra con el pedido: un disco por unidad, del color de su categoría y más alto cuanto más pesa. */
export function BarraCargada({ lineas, cerrada = false }: Props) {
  const quieto = useReducedMotion()
  const [primeras] = useState(lineas)
  const discos = lineas
    .flatMap(({ clave, cantidad, producto, pesoKg }) =>
      Array.from({ length: cantidad }, (_, i) => ({
        clave: `${clave}:${i}`,
        color: `var(--cat-${producto.categoria})`,
        alto: 28 + 36 * Math.min(pesoKg / 20, 1),
      })),
    )
    .slice(0, CABEN)

  return (
    <div className={estilos.barra} aria-hidden>
      <BarraVacia />
      <div className={estilos.carga}>
        <div className={estilos.discos}>
          <AnimatePresence mode="popLayout">
            {discos.map(({ clave, color, alto }, i) => (
              <motion.span
                key={clave}
                layout="position"
                initial={quieto ? false : { x: 120, opacity: 0 }}
                animate={{
                  x: 0,
                  opacity: 1,
                  transition: { ...DISCO, delay: lineas === primeras ? turno(i, discos.length) : 0 },
                }}
                exit={{ x: 120, opacity: 0, transition: { duration: quieto ? 0 : 0.18 } }}
                transition={DISCO}
              >
                <span style={{ height: alto, background: color }} />
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        {cerrada && (
          <motion.svg
            className={estilos.cierre}
            width="22"
            height="48"
            viewBox="0 0 22 48"
            initial={quieto ? false : { x: 160, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            // Sale cuando el último disco ya va por la barra y topa después que él.
            transition={{ ...DISCO, delay: Math.min(0.05 * discos.length, 0.45) }}
          >
            <rect x="1" y="7" width="13" height="34" rx="3" fill="var(--amarillo)" stroke="var(--goma)" strokeWidth="2" />
            <path d="M7.5 6V3H19v14" fill="none" stroke="var(--goma)" strokeWidth="4" strokeLinejoin="round" />
          </motion.svg>
        )}
      </div>
    </div>
  )
}
