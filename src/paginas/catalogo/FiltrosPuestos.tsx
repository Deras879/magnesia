import { AnimatePresence, motion, useIsPresent } from 'motion/react'
import { useRef, type ReactNode, type Ref } from 'react'
import { ASIENTA } from '../../estilos/movimiento'
import { Aspa } from './Aspa'
import estilos from './Catalogo.module.css'
import type { Filtros, Puesto } from './filtros'

type Props = {
  puestos: readonly Puesto[]
  alQuitar: (sin: Filtros) => void
  alQuitarTodos: () => void
  /** Cuando ya no queda ninguno que enfocar. */
  alVaciar: () => void
}

/** Lo que está filtrando ahora. Pulsar uno lo quita. */
export function FiltrosPuestos({ puestos, alQuitar, alQuitarTodos, alVaciar }: Props) {
  const lista = useRef<HTMLUListElement>(null)

  function quitar(sin: Filtros, i: number) {
    // El botón pulsado desaparece: el foco pasa al siguiente, o al anterior si era el último.
    const botones = lista.current?.querySelectorAll<HTMLElement>('li:not([inert]) [data-filtro]') ?? []
    const vecino = botones[i + 1] ?? botones[i - 1]
    if (vecino) vecino.focus()
    else alVaciar()
    alQuitar(sin)
  }

  return (
    <ul ref={lista} aria-label="Filtros puestos" className={estilos.puestos}>
      <AnimatePresence mode="popLayout">
        {puestos.map(({ clave, nombre, sin }, i) => (
          <Hueco key={clave}>
            <button
              type="button"
              data-filtro
              className={estilos.ficha}
              aria-label={`Quitar filtro: ${nombre}`}
              onClick={() => quitar(sin, i)}
            >
              <span>{nombre}</span>
              <Aspa />
            </button>
          </Hueco>
        ))}
        {puestos.length > 1 && (
          <Hueco key="todos">
            <button type="button" className={estilos.quitarTodos} onClick={alQuitarTodos}>
              Quitar todos
            </button>
          </Hueco>
        )}
      </AnimatePresence>
    </ul>
  )
}

function Hueco({ children, ref }: { children: ReactNode; ref?: Ref<HTMLLIElement> }) {
  const sigue = useIsPresent()
  return (
    <motion.li
      ref={ref}
      inert={!sigue}
      layout="position"
      initial={{ opacity: 0.3, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      {children}
    </motion.li>
  )
}
