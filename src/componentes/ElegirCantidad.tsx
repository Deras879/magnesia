import { motion, useAnimationControls } from 'motion/react'
import { useId, useState } from 'react'
import { SACUDIDA } from '../estilos/movimiento'
import { ajustarCantidad } from './cantidad'
import estilos from './ElegirCantidad.module.css'

type Props = {
  /** Lo que se ha pedido, quepa o no. `null` mientras el campo está vacío. */
  pedida: number | null
  existencias: number
  /** Las que ya están en el carrito y no se pueden volver a pedir. */
  llevas?: number
  /** A lo que vuelve el campo si se deja vacío. */
  siVacia?: number
  /** De qué producto es, para los lectores de pantalla, si hay varias en la página. */
  de?: string
  alPedir: (cantidad: number | null) => void
}

/** Nunca enseña más de lo que se puede añadir. Si se pide más, se queda en el tope y dice por qué. */
export function ElegirCantidad({ pedida, existencias, llevas = 0, siVacia = 1, de, alPedir }: Props) {
  const { cantidad, tope, motivo } = ajustarCantidad(pedida ?? siVacia, existencias, llevas)
  const [conBoton, setConBoton] = useState(false)
  const mover = useAnimationControls()
  const idCampo = useId()
  const idMotivo = useId()
  const cual = de ? `: ${de}` : ''

  function pedir(nueva: number | null, boton = false) {
    setConBoton(boton)
    alPedir(nueva)
    if (ajustarCantidad(nueva, existencias, llevas).motivo) void mover.start(SACUDIDA)
  }

  return (
    <>
      <motion.div className={estilos.cantidad} animate={mover}>
        <button
          type="button"
          aria-label={`Quitar una${cual}`}
          aria-disabled={cantidad <= 1 || undefined}
          onClick={() => pedir(cantidad - 1, true)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M2 8h12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
        <label htmlFor={idCampo} className="solo-lector">
          Cantidad{cual}
        </label>
        <input
          id={idCampo}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          role="spinbutton"
          aria-valuenow={cantidad}
          aria-valuemin={1}
          aria-valuemax={tope}
          aria-describedby={idMotivo}
          value={pedida === null ? '' : cantidad}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const cifras = e.target.value.replace(/\D/g, '')
            pedir(cifras === '' ? null : Number(cifras))
          }}
          onBlur={() => pedida === null && alPedir(siVacia)}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
            e.preventDefault()
            pedir(cantidad + (e.key === 'ArrowUp' ? 1 : -1))
          }}
        />
        <button
          type="button"
          aria-label={`Poner una más${cual}`}
          aria-disabled={cantidad >= tope || undefined}
          onClick={() => pedir(cantidad + 1, true)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      </motion.div>
      <p id={idMotivo} role="status" className={estilos.motivo}>
        {/* Con los botones el foco no está en el campo: sin esto, un lector de pantalla no diría la cifra. */}
        {motivo ?? (conBoton && <span className="solo-lector">Cantidad: {cantidad}</span>)}
      </p>
    </>
  )
}
