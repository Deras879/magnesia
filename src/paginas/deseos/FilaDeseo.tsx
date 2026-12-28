import { AnimatePresence, motion, useAnimationControls, useIsPresent, useReducedMotion } from 'motion/react'
import { useId, useRef, useState, type MouseEvent, type Ref } from 'react'
import { Link } from 'react-router'
import { estadoEscrito } from '../../componentes/cantidad'
import { sinRepetir, useFoco } from '../../componentes/foco'
import { ImagenProducto } from '../../componentes/ImagenProducto'
import { ASIENTA, SACUDIDA } from '../../estilos/movimiento'
import { articuloDe, type Producto } from '../../productos'
import { anadirAlCarrito, useCantidadEnCarrito } from '../../tienda/carrito'
import { formatearPrecio } from '../../tienda/formato'
import { rutas } from '../../tienda/rutas'
import estilos from './Deseos.module.css'
import { precioDesde } from './precio'

/** `clave` es el identificador del producto. */
export type Deseo = { clave: string; producto: Producto }

type Props = {
  deseo: Deseo
  /** Si ya no está en la lista, en su sitio queda una nota: «Deshacer» o «Ver el carrito». */
  estado: 'guardado' | 'pasado' | 'quitado'
  /** La variante elegida en esta visita. La lista solo guarda productos, así que al llegar no hay ninguna. */
  elegida?: string
  /** Acaba de volver: el foco va a su botón «Quitar». */
  enfocar: boolean
  alElegir: (variante: string) => void
  alPasar: () => void
  alQuitar: () => void
  alDevolver: () => void
}

/** El producto o, si ha salido de la lista, lo que ha pasado con él. Una cosa sale mientras la otra entra. */
export function FilaDeseo({ estado, ...props }: Props) {
  return (
    // La fila que sale ya no recibe propiedades nuevas: `custom` le dice hacia dónde.
    <AnimatePresence mode="popLayout" initial={false} custom={estado === 'pasado'}>
      {estado === 'guardado' ? (
        <Guardado key="guardado" {...props} />
      ) : (
        <Retirado key={estado} pasado={estado === 'pasado'} {...props} />
      )}
    </AnimatePresence>
  )
}

const nombreDe = ({ nombre, variantes }: Producto, elegida?: string) => {
  const variante = variantes?.find(({ id }) => id === elegida)
  return variante ? `${nombre}, ${variante.nombre}` : nombre
}

type PropsGuardado = Omit<Props, 'estado' | 'alDevolver'> & { ref?: Ref<HTMLElement> }

function Guardado({ deseo: { producto }, elegida, enfocar, alElegir, alPasar, alQuitar, ref }: PropsGuardado) {
  const sigue = useIsPresent()
  const quieto = useReducedMotion()
  const mover = useAnimationControls()
  const selector = useRef<HTMLSelectElement>(null)
  const botonQuitar = useFoco(sigue && enfocar)
  const idEstado = useId()
  const idVariante = useId()

  const falta = Boolean(producto.variantes) && !elegida
  const { existencias } = articuloDe(producto, elegida) ?? producto
  const llevas = useCantidadEnCarrito(producto.id, elegida)
  const agotado = existencias === 0
  const opcion = producto.opcion?.toLowerCase()

  // Un rechazo vale para lo que había al pulsar: si cambia, el aviso rojo ya no es cierto.
  const intento = `${elegida}:${llevas}`
  const [rechazo, setRechazo] = useState<string>()
  const rechazado = rechazo === intento
  if (rechazo !== undefined && !rechazado) setRechazo(undefined)

  function pasar() {
    if (!falta && anadirAlCarrito(producto.id, elegida).ok) return alPasar()
    setRechazo(intento)
    void mover.start(SACUDIDA)
    if (falta && !agotado) selector.current?.focus()
  }

  let texto = estadoEscrito(existencias, llevas, 1, rechazado)
  if (falta && !agotado) texto = rechazado ? `Elige ${opcion} para pasarlo al carrito` : `Quedan ${existencias} en total`
  else if (rechazado) texto += '. Sigue en tu lista.'

  const { precio, varia } = precioDesde(producto, elegida)
  const ficha = rutas.producto(producto.id, elegida)
  const nombre = nombreDe(producto, elegida)

  return (
    <motion.article
      ref={ref}
      inert={!sigue}
      aria-label={producto.nombre}
      className={estilos.guardado}
      data-agotado={producto.existencias === 0 || undefined}
      initial={{ opacity: 0.3, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      // Al carrito, hacia la derecha; fuera de la lista, por donde vuelve si se deshace.
      variants={{
        sale: (pasado: boolean) => ({ opacity: 0, x: pasado ? 40 : -40, transition: { duration: quieto ? 0 : 0.18 } }),
      }}
      exit="sale"
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      {/* Repite el enlace del nombre para quien pulsa la imagen; con teclado basta uno. */}
      <Link to={ficha} className={estilos.marco} tabIndex={-1} aria-hidden>
        <ImagenProducto producto={producto} decorativa />
      </Link>
      <div className={estilos.datos}>
        <div>
          <h2 className={estilos.nombre}>
            <Link to={ficha}>{producto.nombre}</Link>
          </h2>
          <p>{producto.marca}</p>
        </div>
        {/* La clave repite la animación cuando cambia el dato. */}
        <p key={`${varia}:${precio}`} className={estilos.precio}>
          {varia && <span>Desde </span>}
          {formatearPrecio(precio)}
        </p>
      </div>
      <motion.div className={estilos.controles} animate={mover}>
        {producto.variantes && (
          <span className={estilos.selector}>
            <label htmlFor={idVariante} className="solo-lector">
              {producto.opcion} de {producto.nombre}
            </label>
            <select
              ref={selector}
              id={idVariante}
              value={elegida ?? ''}
              aria-invalid={(falta && rechazado) || undefined}
              aria-describedby={idEstado}
              onChange={(e) => alElegir(e.target.value)}
            >
              <option value="" disabled hidden>
                Elige {opcion}
              </option>
              {producto.variantes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                  {/* Para comparar con la lista abierta. Elegida, ya lo dice la fila y no cabe. */}
                  {v.id !== elegida &&
                    `, ${formatearPrecio(v.precio ?? producto.precio)}${v.existencias === 0 ? ' (agotado)' : ''}`}
                </option>
              ))}
            </select>
          </span>
        )}
        <button
          type="button"
          className={`boton ${estilos.pasar}`}
          // No se puede, pero sigue recibiendo foco y clic: responde y explica en vez de quedarse mudo.
          aria-disabled={agotado || (!falta && llevas >= existencias) || undefined}
          aria-describedby={idEstado}
          aria-label={`${agotado ? 'Agotado' : 'Pasar al carrito'}: ${nombre}`}
          onClick={pasar}
        >
          {agotado ? 'Agotado' : 'Pasar al carrito'}
        </button>
        <p id={idEstado} role="status" className={estilos.estado} data-rechazado={rechazado || undefined}>
          {texto}
        </p>
        <button
          ref={botonQuitar}
          type="button"
          className={estilos.quitar}
          aria-label={`Quitar de la lista: ${producto.nombre}`}
          onKeyDown={sinRepetir}
          onClick={alQuitar}
        >
          Quitar
        </button>
      </motion.div>
    </motion.article>
  )
}

/** La nota aparece bajo el cursor: el segundo clic de un doble clic no es para ella. */
function sinDoble(e: MouseEvent) {
  if (e.detail > 1) e.preventDefault()
}

type PropsRetirado = Pick<Props, 'deseo' | 'elegida' | 'alDevolver'> & { pasado: boolean; ref?: Ref<HTMLDivElement> }

function Retirado({ deseo: { producto }, elegida, pasado, alDevolver, ref }: PropsRetirado) {
  const sigue = useIsPresent()
  const quieto = useReducedMotion()
  const boton = useFoco(sigue && !pasado)
  const enlace = useFoco<HTMLAnchorElement>(sigue && pasado)
  const idTexto = useId()
  return (
    <motion.div
      ref={ref}
      inert={!sigue}
      className={estilos.retirado}
      initial={{ opacity: 0.3 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: quieto ? 0 : 0.14 } }}
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      <p id={idTexto}>
        {pasado ? `${nombreDe(producto, elegida)}: ya está en el carrito.` : `Has quitado ${producto.nombre}.`}
      </p>
      {pasado ? (
        <Link
          ref={enlace}
          to={rutas.carrito}
          className="boton boton--claro"
          aria-describedby={idTexto}
          onKeyDown={sinRepetir}
          onClick={sinDoble}
        >
          Ver el carrito
        </Link>
      ) : (
        <button
          ref={boton}
          type="button"
          className="boton boton--claro"
          aria-label={`Deshacer: ${producto.nombre}`}
          aria-describedby={idTexto}
          onKeyDown={sinRepetir}
          onClick={(e) => {
            sinDoble(e)
            if (!e.defaultPrevented) alDevolver()
          }}
        >
          Deshacer
        </button>
      )}
    </motion.div>
  )
}
