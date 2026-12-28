import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import { DISCO, turno } from '../../estilos/movimiento'
import { categorias } from '../../productos'
import { rutas } from '../../tienda/rutas'
import estilos from './BarraCategorias.module.css'

/** Una barra vista de frente. Cada disco es una categoría, y al llegar se cargan de dentro afuera. */
export function BarraCategorias() {
  const quieto = useReducedMotion()
  return (
    <nav aria-label="Categorías" className={estilos.barra}>
      <ul className={estilos.discos}>
        {categorias.map(({ id, nombre }, i) => (
          <motion.li
            key={id}
            initial={quieto ? false : { x: 'min(46vw, 640px)' }}
            animate={{ x: 0 }}
            transition={{ ...DISCO, delay: turno(i, categorias.length, 0.07) }}
          >
            <Link to={rutas.categoria(id)} className={estilos.disco} data-categoria={id}>
              <span className={estilos.nombre}>{nombre}</span>
              <svg className={estilos.flecha} width="28" height="28" viewBox="0 0 28 28" aria-hidden>
                <circle cx="14" cy="14" r="13" fill="var(--letra)" />
                <path
                  d="m11.5 8 6 6-6 6"
                  fill="none"
                  stroke="var(--disco)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </motion.li>
        ))}
      </ul>
    </nav>
  )
}
