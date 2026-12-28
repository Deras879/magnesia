import { Link } from 'react-router'
import { Aviso } from '../../componentes/Aviso'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'

/** Provisional. */
export function Carrito() {
  useTitulo('Carrito')
  return (
    <Aviso
      titulo="Carrito"
      acciones={
        <Link to={rutas.portada} className="boton">
          Volver a la portada
        </Link>
      }
    >
      <p>Aquí irá lo que has añadido, para cambiar cantidades, quitar productos y ver el total.</p>
      <p>Esta página está en construcción. Lo que añadas se queda guardado en este navegador.</p>
    </Aviso>
  )
}
