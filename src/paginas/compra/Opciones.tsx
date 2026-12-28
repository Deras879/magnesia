import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import { DISCO } from '../../estilos/movimiento'
import estilos from './Compra.module.css'

type Opcion<T extends string> = { id: T; nombre: string; detalle: string; dato?: string }

type Props<T extends string> = {
  titulo: string
  opciones: readonly Opcion<T>[]
  elegida?: T
  alElegir: (id: T) => void
  /** Entre el título y las opciones. */
  children: ReactNode
}

/** Un grupo del que se elige una. La marca corre hasta la elegida, como en las variantes de la ficha. */
export function Opciones<T extends string>({ titulo, opciones, elegida, alElegir, children }: Props<T>) {
  const grupo = useId()
  return (
    <fieldset className={estilos.apartado}>
      <legend>
        <h2>{titulo}</h2>
      </legend>
      <div className={estilos.cuerpo}>
        {children}
        {opciones.length > 0 && (
          <div className={estilos.opciones}>
            {opciones.map(({ id, nombre, detalle, dato }) => (
              <label key={id} className={estilos.opcion}>
                <input type="radio" name={grupo} value={id} checked={id === elegida} onChange={() => alElegir(id)} />
                {id === elegida && <motion.span layoutId={grupo} className={estilos.elegida} transition={DISCO} />}
                <span>
                  <span className={estilos.nombre}>{nombre}</span> <span className={estilos.menor}>{detalle}</span>
                </span>{' '}
                {dato && (
                  <span key={dato} className={estilos.importe}>
                    {dato}
                  </span>
                )}
              </label>
            ))}
          </div>
        )}
      </div>
    </fieldset>
  )
}
