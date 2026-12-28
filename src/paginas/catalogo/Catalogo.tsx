import { useId, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { RejillaProductos } from '../../componentes/RejillaProductos'
import { buscarCategoria, productos } from '../../productos'
import { useTitulo } from '../../tienda/useTitulo'
import { Buscador } from './Buscador'
import estilos from './Catalogo.module.css'
import {
  buscar,
  escribirFiltros,
  filtrosPuestos,
  leerFiltros,
  ordenes,
  sinFiltros,
  type Filtros,
  type Orden,
} from './filtros'
import { FiltrosPuestos } from './FiltrosPuestos'
import { PanelFiltros } from './PanelFiltros'
import { SinResultados } from './SinResultados'
import { useSubir } from './useSubir'

const cuantos = (n: number) => `${n} ${n === 1 ? 'producto' : 'productos'}`

/** Todo lo elegido vive en la dirección: la página solo la lee y la escribe. */
export function Catalogo() {
  const [parametros, setParametros] = useSearchParams()
  const filtros = useMemo(() => leerFiltros(parametros), [parametros])
  const { lista, variantes } = useMemo(() => {
    const resultados = buscar(filtros)
    return {
      lista: resultados.map(({ producto }) => producto),
      variantes: new Map(resultados.map(({ producto, varianteId }) => [producto.id, varianteId])),
    }
  }, [filtros])
  const [primeraLista] = useState(lista)
  const puestos = filtrosPuestos(filtros)

  const unica = filtros.categorias.length === 1 ? buscarCategoria(filtros.categorias[0]) : undefined
  const titulo = unica?.nombre ?? 'Catálogo'
  useTitulo(titulo)
  const encabezado = useSubir(titulo)

  // Con los filtros desplegados la página es más alta. Se guarda en el historial, como la altura a la que se
  // estaba: si volver de una ficha los plegara, la lista quedaría en otro sitio.
  const direccion = useLocation()
  const navegar = useNavigate()
  const abierto = direccion.state?.filtrosAbiertos === true
  const setAbierto = (filtrosAbiertos: boolean) =>
    navegar(direccion, { replace: true, state: { filtrosAbiertos }, preventScrollReset: true, flushSync: true })
  const idPanel = useId()
  const idOrden = useId()
  const herramientas = useRef<HTMLDivElement>(null)
  const zona = useRef<HTMLElement>(null)
  const cuenta = useRef<HTMLParagraphElement>(null)
  const enfocarCuenta = () => cuenta.current?.focus({ preventScroll: true })

  function poner(nuevos: Filtros, reemplazar = false) {
    // Con la lista a medias, los resultados nuevos quedarían por encima de la pantalla.
    // 72 px es lo que tapa la cabecera.
    if (zona.current && zona.current.getBoundingClientRect().top < 72) zona.current.scrollIntoView()
    // `flushSync`: si no, la casilla marcada vuelve atrás un instante y dos cambios seguidos se pisan.
    setParametros(escribirFiltros(nuevos), {
      replace: reemplazar,
      state: { filtrosAbiertos: abierto },
      preventScrollReset: true,
      flushSync: true,
    })
  }
  const cambiar = (parte: Partial<Filtros>, reemplazar?: boolean) => poner({ ...filtros, ...parte }, reemplazar)
  /** Para los botones que desaparecen al pulsarlos. */
  function ponerYEnfocar(nuevos: Filtros) {
    enfocarCuenta()
    poner(nuevos)
  }

  return (
    <div className={`contenido ${estilos.pagina}`}>
      <h1 ref={encabezado}>{titulo}</h1>

      <div ref={herramientas} className={estilos.herramientas}>
        <Buscador texto={filtros.texto} alBuscar={(texto) => cambiar({ texto }, true)} />
        <button
          type="button"
          className={`boton boton--claro ${estilos.abrir}`}
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={() => setAbierto(!abierto)}
        >
          Filtros{puestos.length > 0 && ` (${puestos.length})`}
          <span aria-hidden className={estilos.flecha} />
        </button>
        <div className={estilos.orden}>
          <label htmlFor={idOrden} className="solo-lector">
            Ordenar
          </label>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M6 16V4M2.5 7.5 6 4l3.5 3.5M14 4v12M10.5 12.5 14 16l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <select id={idOrden} value={filtros.orden} onChange={(e) => cambiar({ orden: e.target.value as Orden })}>
            {ordenes.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
          <span aria-hidden className={estilos.flecha} />
        </div>
      </div>

      <section id={idPanel} aria-label="Filtros" className={estilos.panel} data-abierto={abierto || undefined}>
        <div className={estilos.dentro}>
          <PanelFiltros filtros={filtros} alCambiar={cambiar} />
          <button
            type="button"
            className={`boton ${estilos.cerrar}`}
            onClick={() => {
              setAbierto(false)
              enfocarCuenta()
              herramientas.current?.scrollIntoView()
            }}
          >
            {lista.length > 0 ? `Ver ${cuantos(lista.length)}` : 'Cerrar los filtros'}
          </button>
        </div>
      </section>

      <section ref={zona} aria-label="Productos" className={estilos.zona}>
        <div className={estilos.resumen}>
          <p ref={cuenta} role="status" tabIndex={-1} className={estilos.cuenta}>
            <span key={lista.length}>
              {lista.length < productos.length && `${lista.length} de `}
              {cuantos(productos.length)}
            </span>
          </p>
          <FiltrosPuestos
            puestos={puestos}
            alQuitar={poner}
            alQuitarTodos={() => ponerYEnfocar({ ...sinFiltros, orden: filtros.orden })}
            alVaciar={enfocarCuenta}
          />
        </div>
        <RejillaProductos
          productos={lista}
          variantes={variantes}
          criterio={[filtros.desde, filtros.hasta, filtros.disponibles, filtros.orden].join()}
        />
        {lista.length === 0 && (
          <SinResultados
            filtros={filtros}
            puestos={puestos}
            trasLista={lista !== primeraLista}
            alCambiar={ponerYEnfocar}
          />
        )}
      </section>
    </div>
  )
}
