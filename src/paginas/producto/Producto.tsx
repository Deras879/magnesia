import { Link } from 'react-router'
import { Aviso } from '../../componentes/Aviso'
import type { Producto as DatosProducto } from '../../productos'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'

/** Provisional. Si el producto no existe, la ruta muestra «no encontrado» y esto no se pinta. */
export function Producto({ producto }: { producto: DatosProducto }) {
  useTitulo(producto.nombre)
  return (
    <Aviso
      titulo={producto.nombre}
      acciones={
        <>
          <Link to={rutas.categoria(producto.categoria)} className="boton">
            Ver su categoría
          </Link>
          <Link to={rutas.portada} className="boton boton--claro">
            Volver a la portada
          </Link>
        </>
      }
    >
      <p>Aquí irá la ficha: la imagen en grande, la descripción, las medidas y los pesos o tallas que hay.</p>
      <p>Esta página está en construcción.</p>
    </Aviso>
  )
}
