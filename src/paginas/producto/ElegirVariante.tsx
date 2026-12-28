import { motion } from 'motion/react'
import { useId } from 'react'
import { DISCO } from '../../estilos/movimiento'
import type { Variante } from '../../productos'
import estilos from './Producto.module.css'

type Props = {
  /** Qué se elige: «Peso», «Talla»… */
  opcion: string
  variantes: readonly Variante[]
  elegida: string
  alElegir: (id: string) => void
}

/** Las variantes van ensartadas en una barra. Las agotadas también se eligen, para ver sus datos. */
export function ElegirVariante({ opcion, variantes, elegida, alElegir }: Props) {
  const grupo = useId()
  return (
    <fieldset className={estilos.variantes}>
      <legend>{opcion}</legend>
      <div className={estilos.barra}>
        {variantes.map(({ id, nombre, existencias }) => (
          <label key={id} className={estilos.variante} data-agotada={existencias === 0 || undefined}>
            <input
              type="radio"
              className="solo-lector"
              name={grupo}
              value={id}
              checked={id === elegida}
              onChange={() => alElegir(id)}
            />
            {id === elegida && <motion.span layoutId={grupo} className={estilos.elegida} transition={DISCO} />}
            <span>{nombre}</span> {existencias === 0 && <span className={estilos.agotada}>Agotado</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
