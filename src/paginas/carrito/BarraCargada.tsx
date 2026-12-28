import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { BarraVacia } from '../../componentes/BarraVacia'
import { DISCO, turno } from '../../estilos/movimiento'
import type { Linea } from '../../tienda/carrito'
import estilos from './Carrito.module.css'

/** Los que caben en la barra más ancha. En una estrecha, los que sobran no se ven. */
const CABEN = 25

/** La barra del carrito: un disco por unidad, del color de su categoría y más alto cuanto más pesa. */
export function BarraCargada({ lineas }: { lineas: readonly Linea[] }) {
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
    </div>
  )
}
