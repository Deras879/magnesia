import { Link } from 'react-router'
import { Aviso } from '../../componentes/Aviso'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'

export function NoEncontrado() {
  useTitulo('No encontrado')
  return (
    <Aviso
      titulo="Aquí no hay nada"
      acciones={
        <>
          <Link to={rutas.catalogo} className="boton">
            Ver el catálogo
          </Link>
          <Link to={rutas.portada} className="boton boton--claro">
            Volver a la portada
          </Link>
        </>
      }
    >
      <p>La dirección está mal escrita o el producto ya no se vende.</p>
    </Aviso>
  )
}
