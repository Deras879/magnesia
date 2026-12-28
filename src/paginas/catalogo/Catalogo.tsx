import { Link, useSearchParams } from 'react-router'
import { Aviso } from '../../componentes/Aviso'
import { buscarCategoria, productos, productosDe } from '../../productos'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'

/** Provisional. La categoría llega en `?categoria=`; una que no existe se ignora. */
export function Catalogo() {
  const [parametros] = useSearchParams()
  const categoria = buscarCategoria(parametros.get('categoria'))
  useTitulo(categoria?.nombre ?? 'Catálogo')
  return (
    <Aviso
      key={categoria?.id ?? 'todo'}
      titulo={categoria?.nombre ?? 'Catálogo'}
      acciones={
        <>
          <Link to={rutas.portada} className="boton">
            Volver a la portada
          </Link>
          {categoria && (
            <Link to={rutas.catalogo} className="boton boton--claro">
              Todo el catálogo
            </Link>
          )}
        </>
      }
    >
      <p>
        {categoria
          ? `Aquí irán los ${productosDe(categoria.id).length} productos de esta categoría.`
          : `Aquí irán los ${productos.length} productos de la tienda, con filtros para encontrar el tuyo.`}
      </p>
      <p>Esta página está en construcción. Mientras tanto, en la portada hay varios que ya puedes añadir al carrito.</p>
    </Aviso>
  )
}
