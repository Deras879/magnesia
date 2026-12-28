import { motion, useAnimationControls } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { REBOTE, SACUDIDA } from '../estilos/movimiento'
import { articuloDe, type Producto } from '../productos'
import { anadirAlCarrito, useCantidadEnCarrito } from '../tienda/carrito'
import estilos from './BotonCarrito.module.css'

type Props = {
  producto: Producto
  /** Obligatoria si el producto tiene variantes. */
  varianteId?: string
  /** Unidades que añade cada pulsación. */
  cantidad?: number
}

/** «Añadir al carrito» y, debajo, cuántas quedan o cuántas llevas. */
export function BotonCarrito(props: Props) {
  // Otra variante es otro botón: no hereda el «Añadido» de la anterior.
  return <Boton key={`${props.producto.id}:${props.varianteId}`} {...props} />
}

function estadoEscrito(existencias: number, llevas: number, cantidad: number, rechazado: boolean) {
  if (existencias === 0) return rechazado ? 'No queda ninguna unidad' : 'Sin existencias'
  if (llevas >= existencias) {
    return existencias === 1 ? 'Ya llevas la única que hay' : `Ya llevas las ${existencias} que hay`
  }
  const resto = existencias - llevas
  if (rechazado && cantidad > resto) return resto === 1 ? 'Solo queda 1 más' : `Solo quedan ${resto} más`
  if (llevas > 0) return `Llevas ${llevas} de ${existencias}`
  return existencias === 1 ? 'Queda 1' : `Quedan ${existencias}`
}

function Boton({ producto, varianteId, cantidad = 1 }: Props) {
  const existencias = articuloDe(producto, varianteId)?.existencias ?? 0
  const llevas = useCantidadEnCarrito(producto.id, varianteId)
  const [fase, setFase] = useState<'listo' | 'hecho' | 'rechazado'>('listo')
  // Un rechazo vale para lo que había al pulsar: si cambia, el aviso rojo ya no es cierto.
  const intento = `${llevas}:${cantidad}`
  const [intentoAnterior, setIntentoAnterior] = useState(intento)
  if (intento !== intentoAnterior) {
    setIntentoAnterior(intento)
    if (fase === 'rechazado') setFase('listo')
  }

  const vuelta = useRef<ReturnType<typeof setTimeout>>(undefined)
  const mover = useAnimationControls()
  const idEstado = useId()
  useEffect(() => () => clearTimeout(vuelta.current), [])

  const agotado = existencias === 0
  const nombreVariante = producto.variantes?.find((v) => v.id === varianteId)?.nombre

  function pulsar() {
    clearTimeout(vuelta.current)
    if (anadirAlCarrito(producto.id, varianteId, cantidad).ok) {
      setFase('hecho')
      vuelta.current = setTimeout(() => setFase('listo'), 1200)
    } else {
      setFase('rechazado')
      void mover.start(SACUDIDA)
    }
  }

  return (
    <motion.div className={estilos.grupo} animate={mover}>
      <button
        type="button"
        className={`boton ${estilos.boton}`}
        // Agotado sigue recibiendo foco y clic: responde y explica en vez de quedarse mudo.
        aria-disabled={agotado || undefined}
        aria-describedby={idEstado}
        aria-label={`${agotado ? 'Agotado' : 'Añadir al carrito'}: ${producto.nombre}${nombreVariante ? `, ${nombreVariante}` : ''}`}
        onClick={pulsar}
      >
        <span className={estilos.textos}>
          <span className={fase === 'hecho' ? estilos.oculto : undefined}>
            {agotado ? 'Agotado' : 'Añadir al carrito'}
          </span>
          <span className={fase === 'hecho' ? undefined : estilos.oculto}>
            {fase === 'hecho' && (
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <motion.path
                  d="M2.5 8.5 6.5 12.5 13.5 4"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={REBOTE}
                />
              </svg>
            )}
            Añadido
          </span>
        </span>
      </button>
      <p id={idEstado} role="status" className={estilos.estado} data-rechazado={fase === 'rechazado' || undefined}>
        {estadoEscrito(existencias, llevas, cantidad, fase === 'rechazado')}
      </p>
    </motion.div>
  )
}
