import { motion } from 'motion/react'
import { NavLink, Link } from 'react-router'
import { DISCO } from '../estilos/movimiento'
import { useCarrito } from '../tienda/carrito'
import { useDeseos } from '../tienda/deseos'
import { rutas } from '../tienda/rutas'
import { BarraCarrito } from './BarraCarrito'
import estilos from './Cabecera.module.css'
import { IconoGuardar } from './IconoGuardar'

/** Se desliza de un enlace a otro al cambiar de página. */
const Marca = () => <motion.span layoutId="marca-cabecera" className={estilos.marca} transition={DISCO} />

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
  const { unidades } = useCarrito()
  const guardados = useDeseos().length
  return (
    <motion.header layoutRoot className={estilos.cabecera}>
      <div className={`contenido ${estilos.fila}`}>
        <Link to={rutas.portada} className={estilos.logo} aria-label="Magnesia, ir a la portada">
          Magnesia
        </Link>
        <nav aria-label="Principal" className={estilos.nav}>
          <NavLink to={rutas.catalogo} className={estilos.enlace}>
            {({ isActive }) => (
              <>
                {isActive && <Marca />}
                <span>Catálogo</span>
              </>
            )}
          </NavLink>
          <NavLink to={rutas.deseos} className={estilos.enlace}>
            {({ isActive }) => (
              <>
                {isActive && <Marca />}
                <IconoGuardar relleno={guardados > 0} />
                <span className={estilos.largo}>Deseos</span>{' '}
                <Contador valor={guardados} unidad="producto" unidades="productos" />
              </>
            )}
          </NavLink>
          <NavLink to={rutas.carrito} className={estilos.enlace}>
            {({ isActive }) => (
              <>
                {isActive && <Marca />}
                <BarraCarrito unidades={unidades} />
                <span className={estilos.largo}>Carrito</span>{' '}
                <Contador valor={unidades} unidad="unidad" unidades="unidades" />
              </>
            )}
          </NavLink>
        </nav>
      </div>
    </motion.header>
  )
}
