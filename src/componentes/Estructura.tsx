import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { ASIENTA } from '../estilos/movimiento'
import { Cabecera } from './Cabecera'
import estilos from './Estructura.module.css'
import { Pie } from './Pie'

/** Lo que comparten todas las páginas. Sin `children`, pinta la ruta activa. */
export function Estructura({ children }: { children?: ReactNode }) {
  const quieto = useReducedMotion()
  const { pathname } = useLocation()
  const contenido = useRef<HTMLElement>(null)
  const anterior = useRef(pathname)

  // Al cambiar de página el foco pasa al contenido, como en una carga normal.
  useEffect(() => {
    if (anterior.current === pathname) return
    anterior.current = pathname
    contenido.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className={estilos.estructura}>
      <a href="#contenido" className={`boton ${estilos.saltar}`}>
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido" ref={contenido} tabIndex={-1}>
        {/* Visible desde el primer fotograma: solo se asienta. La portada trae su propia llegada. */}
        <motion.div
          key={pathname}
          initial={quieto || pathname === '/' ? false : { y: 14 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.36, ease: ASIENTA }}
        >
          {children ?? <Outlet />}
        </motion.div>
      </main>
      <Pie />
      <ScrollRestoration />
    </div>
  )
}
