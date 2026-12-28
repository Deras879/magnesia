import { Link } from 'react-router'
import { BotonCarrito } from '../../componentes/BotonCarrito'
import { ImagenProducto } from '../../componentes/ImagenProducto'
import { RejillaProductos } from '../../componentes/RejillaProductos'
import { buscarProducto, productos } from '../../productos'
import { formatearPrecio } from '../../tienda/formato'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'
import { BarraCategorias } from './BarraCategorias'
import estilos from './Portada.module.css'

const paraEmpezar = ['barra-olimpica-20', 'disco-olimpico-goma', 'mancuerna-hexagonal', 'banco-plano'].map(
  (id) => buscarProducto(id)!,
)
const bloque = buscarProducto('bloque-magnesia')!

export function Portada() {
  useTitulo()
  return (
    <>
      <section className={estilos.entrada}>
        <div className={`contenido ${estilos.reparto}`}>
          <h1 className={estilos.titular}>Carga la barra</h1>
          <div className={estilos.presentacion}>
            <p>
              Magnesia vende material para entrenar con peso, en casa o en un gimnasio. Elige un disco para ver esa
              parte de la tienda.
            </p>
            <Link to={rutas.catalogo} className="boton">
              Ver el catálogo
            </Link>
          </div>
          <BarraCategorias />
        </div>
      </section>

      <section className={`contenido ${estilos.empezar}`} aria-labelledby="empezar">
        <div className={estilos.encabezado}>
          <h2 id="empezar">Cuatro piezas para empezar</h2>
          <p>Con una barra, discos, mancuernas y un banco ya se puede entrenar todo el cuerpo.</p>
        </div>
        <RejillaProductos productos={paraEmpezar} />
        <Link to={rutas.catalogo} className="boton boton--claro">
          Ver los {productos.length} productos
        </Link>
      </section>

      <section className={estilos.nombre} aria-labelledby="nombre">
        <div className={`contenido ${estilos.nombreReparto}`}>
          <ImagenProducto producto={bloque} />
          <div className={estilos.nombreTexto}>
            <h2 id="nombre">El polvo blanco de las manos</h2>
            <p>
              La magnesia seca el sudor para que la barra no se escurra. Cuesta poco, se frota en las palmas antes de
              levantar y acaba por todas partes. De ahí sale el nombre de la tienda.
            </p>
            <div className={estilos.nombreCompra}>
              <p className={estilos.precio}>{formatearPrecio(bloque.precio)}</p>
              <BotonCarrito producto={bloque} />
              <Link to={rutas.producto(bloque.id)} className={estilos.ficha}>
                Ver los bloques de magnesia
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
