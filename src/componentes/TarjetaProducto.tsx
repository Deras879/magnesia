import { useId, useState } from 'react'
import { Link } from 'react-router'
import { articuloDe, varianteInicial, type Producto } from '../productos'
import { formatearPeso, formatearPrecio } from '../tienda/formato'
import { rutas } from '../tienda/rutas'
import { BotonCarrito } from './BotonCarrito'
import { BotonGuardar } from './BotonGuardar'
import { ImagenProducto } from './ImagenProducto'
import estilos from './TarjetaProducto.module.css'

type Props = {
  producto: Producto
  /** Con cuál empieza, si tiene variantes. Por defecto, la primera que se puede comprar. */
  variante?: string
  /** Al cambiar, la tarjeta vuelve a `variante`: su precio es el que se ha filtrado u ordenado. */
  criterio?: string
}

/** Ponla dentro de `RejillaProductos`, que decide cuántas caben por fila. */
export function TarjetaProducto({ producto, variante = varianteInicial(producto), criterio }: Props) {
  const [varianteId, setVarianteId] = useState(variante)
  const [criterioAnterior, setCriterioAnterior] = useState(criterio)
  if (criterio !== criterioAnterior) {
    setCriterioAnterior(criterio)
    setVarianteId(variante)
  }
  const idVariante = useId()
  const { precio, pesoKg } = articuloDe(producto, varianteId)!
  // La ficha se abre con lo elegido aquí. La inicial es la suya y no hace falta decirla.
  const ficha = rutas.producto(producto.id, varianteId === varianteInicial(producto) ? undefined : varianteId)

  return (
    <article className={estilos.tarjeta}>
      {/* Repite el enlace del nombre para quien pulsa la imagen; con teclado basta uno. */}
      <Link to={ficha} className={estilos.marco} tabIndex={-1} aria-hidden>
        <ImagenProducto producto={producto} decorativa />
      </Link>
      <h3 className={estilos.nombre}>
        <Link to={ficha}>{producto.nombre}</Link>
      </h3>
      <div className={estilos.guardar}>
        <BotonGuardar producto={producto} soloIcono />
      </div>
      <p className={estilos.marca}>{producto.marca}</p>
      <div className={estilos.compra}>
        <div className={estilos.datos}>
          <p key={precio} className={estilos.precio}>
            {formatearPrecio(precio)}
          </p>
          {producto.variantes ? (
            <span className={estilos.selector}>
              <label htmlFor={idVariante} className="solo-lector">
                {producto.opcion} de {producto.nombre}
              </label>
              <select id={idVariante} value={varianteId} onChange={(e) => setVarianteId(e.target.value)}>
                {producto.variantes.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nombre}
                    {/* Elegida, ya lo dice el botón y no cabe. */}
                    {v.existencias === 0 && v.id !== varianteId && ' (agotado)'}
                  </option>
                ))}
              </select>
            </span>
          ) : (
            <span className={estilos.peso}>{formatearPeso(pesoKg)}</span>
          )}
        </div>
        <BotonCarrito producto={producto} varianteId={varianteId} />
      </div>
    </article>
  )
}
