/* eslint-disable react-refresh/only-export-components -- Aquí solo se une cada dirección con su página. */
import { Link, useParams, type RouteObject } from 'react-router'
import { Aviso } from './componentes/Aviso'
import { Estructura } from './componentes/Estructura'
import { Carrito } from './paginas/carrito/Carrito'
import { Catalogo } from './paginas/catalogo/Catalogo'
import { Compra } from './paginas/compra/Compra'
import { Confirmacion } from './paginas/compra/Confirmacion'
import { Deseos } from './paginas/deseos/Deseos'
import { NoEncontrado } from './paginas/no-encontrado/NoEncontrado'
import { Portada } from './paginas/portada/Portada'
import { Producto } from './paginas/producto/Producto'
import { buscarProducto } from './productos'

function RutaProducto() {
  const producto = buscarProducto(useParams().id)
  return producto ? <Producto producto={producto} /> : <NoEncontrado />
}

function ErrorInesperado() {
  return (
    <Estructura>
      <Aviso
        titulo="Esta página ha fallado"
        acciones={
          <Link to="/" reloadDocument className="boton">
            Volver a la portada
          </Link>
        }
      >
        <p>Es un error de la tienda. Tu carrito y tu lista de deseos siguen guardados.</p>
      </Aviso>
    </Estructura>
  )
}

export const definicionRutas: RouteObject[] = [
  {
    element: <Estructura />,
    errorElement: <ErrorInesperado />,
    children: [
      { path: '/', element: <Portada /> },
      { path: '/catalogo', element: <Catalogo /> },
      { path: '/producto/:id', element: <RutaProducto /> },
      { path: '/carrito', element: <Carrito /> },
      { path: '/deseos', element: <Deseos /> },
      { path: '/compra', element: <Compra /> },
      { path: '/compra/pedido', element: <Confirmacion /> },
      { path: '*', element: <NoEncontrado /> },
    ],
  },
]
