import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { ASIENTA } from '../estilos/movimiento'
import { Cabecera } from './Cabecera'
import estilos from './Estructura.module.css'
import { Pie } from './Pie'

/** Lo que comparten todas las páginas. Sin `children`, pinta la ruta activa. */
export function Estructura({ children }: { children?: ReactNode }) {
  const quieto = useReducedMotion()
  const { pathname, search } = useLocation()
  const y = useMotionValue(0)
  const contenido = useRef<HTMLElement>(null)
  const anterior = useRef({ pathname, search })

  // Otra página es otra llegada. El contenido se ve desde el primer fotograma: solo se asienta.
  // La portada trae la suya, y los filtros del catálogo mueven solo lo que cambia.
  useLayoutEffect(() => {
    if (quieto || pathname === '/') return
    y.set(14)
    const llegada = animate(y, 0, { duration: 0.36, ease: ASIENTA })
    return () => {
      llegada.stop()
      y.set(0)
    }
  }, [pathname, quieto, y])

  // Al cambiar de página el foco pasa al contenido, como en una carga normal. Si solo cambia la
  // consulta (categoría, filtros) se queda donde estaba, salvo que lo enfocado haya desaparecido.
  useEffect(() => {
    const antes = anterior.current
    anterior.current = { pathname, search }
    if (antes.pathname === pathname) {
      const focoPerdido = document.activeElement === document.body
      if (antes.search === search || !focoPerdido) return
    }
    contenido.current?.focus({ preventScroll: true })
  }, [pathname, search])

  return (
    <div className={estilos.estructura}>
      <a href="#contenido" className={`boton ${estilos.saltar}`}>
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido" ref={contenido} tabIndex={-1}>
        <motion.div key={pathname} style={{ y }}>
          {children ?? <Outlet />}
        </motion.div>
      </main>
      <Pie />
      {/* Toda carga completa llega con la clave «default»: sin la dirección, heredaría la altura de otra página. */}
      <ScrollRestoration getKey={({ key, pathname, search }) => (key === 'default' ? pathname + search : key)} />
    </div>
  )
}
