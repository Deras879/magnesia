import { Link } from 'react-router'
import { Aviso } from '../../componentes/Aviso'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'

/** Provisional. */
export function Compra() {
  useTitulo('Compra')
  return (
    <Aviso
      titulo="Compra"
      acciones={
        <Link to={rutas.carrito} className="boton">
          Volver al carrito
        </Link>
      }
    >
      <p>Aquí irá el último paso del pedido, simulado de principio a fin.</p>
      <p>Esta página está en construcción. No se cobrará nada ni se pedirán datos de tarjeta.</p>
    </Aviso>
  )
}
