import { NavLink, Link } from 'react-router'
import { useCarrito } from '../tienda/carrito'
import { useDeseos } from '../tienda/deseos'
import { rutas } from '../tienda/rutas'
import { BarraCarrito } from './BarraCarrito'
import estilos from './Cabecera.module.css'
import { IconoGuardar } from './IconoGuardar'
import { MarcaEnlace } from './MarcaEnlace'

function Contador({ valor, unidad, unidades }: { valor: number; unidad: string; unidades: string }) {
  return (
    <>
      <span key={valor} className={estilos.contador}>
        {valor}
      </span>
      <span className="solo-lector"> {valor === 1 ? unidad : unidades}</span>
    </>
  )
}

export function Cabecera() {
  const { lineas, unidades } = useCarrito()
  const guardados = useDeseos().length
  return (
    <header className={estilos.cabecera}>
      <div className={`contenido ${estilos.fila}`}>
        <Link to={rutas.portada} className={estilos.logo} aria-label="Magnesia, ir a la portada">
          Magnesia
        </Link>
        <nav aria-label="Principal" className={estilos.nav}>
          <NavLink to={rutas.catalogo} className={estilos.enlace}>
            {({ isActive }) => (
              <>
                {isActive && <MarcaEnlace className={estilos.marca} />}
                <span>Catálogo</span>
              </>
            )}
          </NavLink>
          <NavLink to={rutas.deseos} className={estilos.enlace}>
            {({ isActive }) => (
              <>
                {isActive && <MarcaEnlace className={estilos.marca} />}
                <IconoGuardar relleno={guardados > 0} />
                <span className={estilos.largo}>Deseos</span>{' '}
                <Contador valor={guardados} unidad="producto" unidades="productos" />
              </>
            )}
          </NavLink>
          <NavLink to={rutas.carrito} className={estilos.enlace}>
            {({ isActive }) => (
              <>
                {isActive && <MarcaEnlace className={estilos.marca} />}
                <BarraCarrito lineas={lineas} />
                <span className={estilos.largo}>Carrito</span>{' '}
                <Contador valor={unidades} unidad="unidad" unidades="unidades" />
              </>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
