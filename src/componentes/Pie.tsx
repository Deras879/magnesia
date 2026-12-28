import { Link } from 'react-router'
import { rutas } from '../tienda/rutas'
import estilos from './Pie.module.css'

export function Pie() {
  return (
    <footer className={estilos.pie}>
      <div className={`contenido ${estilos.fila}`}>
        <div>
          <p className={estilos.aviso}>Esta tienda es una demostración.</p>
          <p>
            Las marcas, los productos y los precios son inventados. No se cobra ni se envía nada, y tu carrito y tu
            lista de deseos solo se guardan en este navegador.
          </p>
        </div>
        <nav aria-label="Pie de página">
          <ul className={estilos.enlaces}>
            <li>
              <Link to={rutas.catalogo}>Catálogo</Link>
            </li>
            <li>
              <Link to={rutas.deseos}>Lista de deseos</Link>
            </li>
            <li>
              <Link to={rutas.carrito}>Carrito</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
