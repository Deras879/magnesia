import { AnimatePresence, motion } from 'motion/react'
import { DISCO } from '../estilos/movimiento'

const discos = [
  { alto: 24, color: 'var(--cat-discos)' },
  { alto: 24, color: 'var(--cat-barras)' },
  { alto: 20, color: 'var(--amarillo)' },
  { alto: 16, color: 'var(--cat-mancuernas)' },
  { alto: 12, color: 'var(--cat-accesorios)' },
]

/** El icono del carrito: una barra que recibe un disco por unidad, hasta cinco. */
export function BarraCarrito({ unidades }: { unidades: number }) {
  return (
    <svg width="58" height="28" viewBox="0 0 58 28" aria-hidden style={{ overflow: 'visible' }}>
      <path d="M0 14h8" stroke="var(--goma)" strokeWidth="3" />
      <path d="M10 14h47" stroke="var(--linea)" strokeWidth="5" strokeLinecap="round" />
      <rect x="7" y="7" width="4" height="14" rx="1.5" fill="var(--goma)" />
      <AnimatePresence initial={false}>
        {discos.slice(0, unidades).map(({ alto, color }, i) => (
          <motion.rect
            key={color}
            x={13 + i * 8.5}
            y={14 - alto / 2}
            width="7"
            height={alto}
            rx="2"
            fill={color}
            stroke="var(--goma)"
            strokeWidth="1.2"
            initial={{ x: 34, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 34, opacity: 0, transition: { duration: 0.18 } }}
            transition={DISCO}
          />
        ))}
      </AnimatePresence>
    </svg>
  )
}
