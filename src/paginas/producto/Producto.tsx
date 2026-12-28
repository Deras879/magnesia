import { Link, useSearchParams } from 'react-router'
import { ImagenProducto } from '../../componentes/ImagenProducto'
import { RejillaProductos } from '../../componentes/RejillaProductos'
import { articuloDe, buscarCategoria, productosDe, type Producto as DatosProducto } from '../../productos'
import { formatearPeso, formatearPrecio } from '../../tienda/formato'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'
import { Compra } from './Compra'
import { ElegirVariante } from './ElegirVariante'
import estilos from './Producto.module.css'
import { leerVariante } from './variante'

/** Si el producto no existe, la ruta muestra «no encontrado» y esto no se pinta. */
export function Producto({ producto }: { producto: DatosProducto }) {
  useTitulo(producto.nombre)
  const [parametros, setParametros] = useSearchParams()
  const varianteId = leerVariante(producto, parametros)
  const { precio, pesoKg, medidas } = articuloDe(producto, varianteId)!
  const categoria = buscarCategoria(producto.categoria)!.nombre.toLowerCase()
  const otros = productosDe(producto.categoria).filter(({ id }) => id !== producto.id)

  // Reemplaza la entrada del historial: «atrás» vuelve a donde se estaba, no a la variante anterior.
  const elegir = (variante: string) =>
    setParametros({ variante }, { replace: true, preventScrollReset: true, flushSync: true })

  return (
    <>
      <div className={`contenido ${estilos.ficha}`}>
        <ImagenProducto producto={producto} className={estilos.imagen} />
        <div className={estilos.datos}>
          <div className={estilos.encabezado}>
            <h1>{producto.nombre}</h1>
            <p className={estilos.marca}>{producto.marca}</p>
          </div>
          {/* La clave repite la animación cuando cambia el dato, no en cada variante. */}
          <p key={precio} className={estilos.precio}>
            {formatearPrecio(precio)}
          </p>
          <p className={estilos.descripcion}>{producto.descripcion}</p>
          {producto.variantes && (
            <ElegirVariante
              opcion={producto.opcion!}
              variantes={producto.variantes}
              elegida={varianteId!}
              alElegir={elegir}
            />
          )}
          <dl className={estilos.medidas}>
            <div>
              <dt>Peso</dt>
              <dd key={pesoKg}>{formatearPeso(pesoKg)}</dd>
            </div>
            <div>
              <dt>Medidas</dt>
              <dd key={medidas}>{medidas}</dd>
            </div>
          </dl>
          <Compra producto={producto} varianteId={varianteId} />
        </div>
      </div>

      {otros.length > 0 && (
        <section className={`contenido ${estilos.otros}`} aria-labelledby="otros">
          <h2 id="otros">Más {categoria}</h2>
          <RejillaProductos productos={otros} />
          <Link to={rutas.categoria(producto.categoria)} className="boton boton--claro">
            Ver {categoria} en el catálogo
          </Link>
        </section>
      )}
    </>
  )
}
