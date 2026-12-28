import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { DISCO } from '../estilos/movimiento'
import type { Linea } from '../tienda/carrito'

/** El alto de cada sitio de la barra, desde el tope. Caben tantos discos como sitios hay. */
const ALTOS = [24, 24, 20, 16, 12]
/** De un disco al siguiente. */
const PASO = 8.5

/**
 * Un disco por unidad, en el orden del carrito. Si no caben todos, cada producto conserva al menos uno, para que
 * se siga viendo qué hay, y los sitios que sobran se llenan desde el tope.
 */
function discosDe(lineas: readonly Linea[]) {
  const visibles = lineas.slice(0, ALTOS.length)
  let libres = ALTOS.length - visibles.length
  return visibles.flatMap(({ clave, cantidad, producto }) => {
    const repetidos = Math.min(cantidad - 1, libres)
    libres -= repetidos
    return Array.from({ length: 1 + repetidos }, (_, i) => ({
      clave: `${clave}:${i}`,
      color: `var(--cat-${producto.categoria})`,
    }))
  })
}

/** El icono del carrito: una barra que recibe un disco por unidad, del color de su categoría, hasta cinco. */
export function BarraCarrito({ lineas }: { lineas: readonly Linea[] }) {
  const quieto = useReducedMotion()
  const discos = discosDe(lineas).map(({ clave, color }, i) => ({
    clave,
    x: i * PASO,
    // El alto es del sitio, no del disco: al correrse, crece o encoge hasta el de su sitio nuevo.
    talla: { attrY: 14 - ALTOS[i]! / 2, height: ALTOS[i]! },
    aspecto: { x: 13, width: 7, rx: 2, fill: color, stroke: 'var(--goma)', strokeWidth: 1.2 },
  }))
  return (
    <svg width="58" height="28" viewBox="0 0 58 28" aria-hidden style={{ overflow: 'visible' }}>
      <path d="M0 14h8" stroke="var(--goma)" strokeWidth="3" />
      <path d="M10 14h47" stroke="var(--linea)" strokeWidth="5" strokeLinecap="round" />
      <rect x="7" y="7" width="4" height="14" rx="1.5" fill="var(--goma)" />
      {quieto ? (
        // Sin Motion y sin la transición mínima de `base.css`: con cualquiera de las dos, el disco nuevo se ve un
        // fotograma encima de otro que aún no se ha corrido.
        discos.map(({ clave, x, talla, aspecto }) => (
          <rect
            key={clave}
            {...aspecto}
            x={aspecto.x + x}
            y={talla.attrY}
            height={talla.height}
            style={{ transition: 'none' }}
          />
        ))
      ) : (
        <AnimatePresence initial={false}>
          {discos.map(({ clave, x, talla, aspecto }) => (
            <motion.rect
              key={clave}
              {...aspecto}
              initial={{ x: x + 34, opacity: 0, ...talla }}
              animate={{ x, opacity: 1, ...talla }}
              exit={{ x: x + 34, opacity: 0, transition: { duration: 0.18 } }}
              transition={DISCO}
            />
          ))}
        </AnimatePresence>
      )}
    </svg>
  )
}
