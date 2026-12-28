import { Link } from 'react-router'
import { Aviso } from '../../componentes/Aviso'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'

/** Provisional. */
export function Deseos() {
  useTitulo('Lista de deseos')
  return (
    <Aviso
      titulo="Lista de deseos"
      acciones={
        <Link to={rutas.portada} className="boton">
          Volver a la portada
        </Link>
      }
    >
      <p>Aquí irán los productos que marques con el corazón, para verlos juntos y pasarlos al carrito.</p>
      <p>Esta página está en construcción. Lo que guardes se queda en este navegador.</p>
    </Aviso>
  )
}
