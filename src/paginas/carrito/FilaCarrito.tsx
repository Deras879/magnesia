import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import { Link } from 'react-router'
import { ajustarCantidad } from '../../componentes/cantidad'
import { ElegirCantidad } from '../../componentes/ElegirCantidad'
import { ImagenProducto } from '../../componentes/ImagenProducto'
import { ASIENTA } from '../../estilos/movimiento'
import { cambiarCantidad, type Linea } from '../../tienda/carrito'
import { formatearPrecio } from '../../tienda/formato'
import { rutas } from '../../tienda/rutas'
import estilos from './Carrito.module.css'

type Props = {
  linea: Linea
  /** Ya no está en el carrito: en su sitio queda «Deshacer». */
  quitada: boolean
  /** Acaba de volver: el foco va a su botón «Quitar». */
  enfocar: boolean
  alQuitar: () => void
  alDevolver: () => void
}

/** El producto o, si se ha quitado, la forma de devolverlo. Una cosa sale mientras la otra entra. */
export function FilaCarrito({ linea, quitada, enfocar, alQuitar, alDevolver }: Props) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {quitada ? (
        <Quitada key="quitada" linea={linea} alDevolver={alDevolver} />
      ) : (
        <Puesta key="puesta" linea={linea} enfocar={enfocar} alQuitar={alQuitar} />
      )}
    </AnimatePresence>
  )
}

const nombreDe = ({ producto, variante }: Linea) =>
  variante ? `${producto.nombre}, ${variante.nombre}` : producto.nombre

/** Lleva el foco a un botón cuando aparece, también si vuelve antes de haber terminado de irse. */
function useFoco(activo: boolean) {
  const boton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (activo) boton.current?.focus()
  }, [activo])
  return boton
}

/** Con Intro mantenido, el foco salta de «Quitar» a «Deshacer» y la repetición desharía lo hecho. */
function sinRepetir(e: KeyboardEvent) {
  if (e.repeat) e.preventDefault()
}

type PropsPuesta = Pick<Props, 'linea' | 'enfocar' | 'alQuitar'> & { ref?: Ref<HTMLElement> }

function Puesta({ linea, enfocar, alQuitar, ref }: PropsPuesta) {
  const { producto, variante, precio, existencias, cantidad, subtotal } = linea
  const sigue = useIsPresent()
  const quieto = useReducedMotion()
  const botonQuitar = useFoco(sigue && enfocar)
  const nombre = nombreDe(linea)
  const ficha = rutas.producto(producto.id, variante?.id)

  // Manda el carrito. Lo pedido solo se usa mientras explica lo que hay: por qué se ha quedado en el tope,
  // o que el campo está vacío a medio escribir.
  const [pedida, setPedida] = useState<number | null>(cantidad)
  const quedaEn = (pedir: number) => ajustarCantidad(pedir, existencias, 0).cantidad
  const vigente = pedida === null || quedaEn(pedida) === cantidad ? pedida : cantidad

  function pedir(nueva: number | null) {
    setPedida(nueva)
    if (nueva !== null) cambiarCantidad(producto.id, variante?.id, quedaEn(nueva))
  }

  return (
    <motion.article
      ref={ref}
      inert={!sigue}
      aria-label={nombre}
      className={estilos.puesta}
      initial={{ opacity: 0.3, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: quieto ? 0 : 0.18 } }}
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      {/* Repite el enlace del nombre para quien pulsa la imagen; con teclado basta uno. */}
      <Link to={ficha} className={estilos.marco} tabIndex={-1} aria-hidden>
        <ImagenProducto producto={producto} decorativa />
      </Link>
      <div className={estilos.datos}>
        <h2 className={estilos.nombre}>
          <Link to={ficha}>{producto.nombre}</Link>
        </h2>
        {variante && (
          <p>
            {producto.opcion}: {variante.nombre}
          </p>
        )}
        <p>{formatearPrecio(precio)} por unidad</p>
      </div>
      <div className={estilos.controles}>
        <ElegirCantidad pedida={vigente} existencias={existencias} siVacia={cantidad} de={nombre} alPedir={pedir} />
        <button
          ref={botonQuitar}
          type="button"
          className={estilos.quitar}
          aria-label={`Quitar del carrito: ${nombre}`}
          onKeyDown={sinRepetir}
          onClick={alQuitar}
        >
          Quitar
        </button>
        <p className={estilos.subtotal}>
          <span>Subtotal</span>{' '}
          {/* La clave repite la animación cuando cambia el dato. */}
          <span key={subtotal} className={estilos.cifra}>
            {formatearPrecio(subtotal)}
          </span>
        </p>
      </div>
    </motion.article>
  )
}

type PropsQuitada = Pick<Props, 'linea' | 'alDevolver'> & { ref?: Ref<HTMLDivElement> }

function Quitada({ linea, alDevolver, ref }: PropsQuitada) {
  const sigue = useIsPresent()
  const quieto = useReducedMotion()
  const boton = useFoco(sigue)
  const idTexto = useId()
  const nombre = nombreDe(linea)
  return (
    <motion.div
      ref={ref}
      inert={!sigue}
      className={estilos.quitada}
      initial={{ opacity: 0.3 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: quieto ? 0 : 0.14 } }}
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      <p id={idTexto}>
        Has quitado {nombre} ({linea.cantidad === 1 ? '1 unidad' : `${linea.cantidad} unidades`}).
      </p>
      <button
        ref={boton}
        type="button"
        className="boton boton--claro"
        aria-label={`Deshacer: ${nombre}`}
        aria-describedby={idTexto}
        onKeyDown={sinRepetir}
        onClick={alDevolver}
      >
        Deshacer
      </button>
    </motion.div>
  )
}
