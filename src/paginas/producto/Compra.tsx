import { useState } from 'react'
import { Link } from 'react-router'
import { BotonCarrito } from '../../componentes/BotonCarrito'
import { BotonGuardar } from '../../componentes/BotonGuardar'
import { ajustarCantidad } from '../../componentes/cantidad'
import { ElegirCantidad } from '../../componentes/ElegirCantidad'
import { articuloDe, type Producto } from '../../productos'
import { useCantidadEnCarrito } from '../../tienda/carrito'
import { rutas } from '../../tienda/rutas'
import estilos from './Producto.module.css'

/** Cantidad, «Añadir al carrito» y «Guardar». */
export function Compra({ producto, varianteId }: { producto: Producto; varianteId?: string }) {
  const { existencias } = articuloDe(producto, varianteId)!
  const llevas = useCantidadEnCarrito(producto.id, varianteId)
  // Se guarda lo que se pide, aunque no quepa: al pasar a otra variante con más existencias, vuelve a valer.
  const [pedida, setPedida] = useState<number | null>(1)

  // Lo pedido ya está en el carrito: la siguiente vez se empieza de nuevo.
  const [antes, setAntes] = useState({ varianteId, llevas })
  if (antes.varianteId !== varianteId || antes.llevas !== llevas) {
    setAntes({ varianteId, llevas })
    if (antes.varianteId === varianteId && llevas > antes.llevas) setPedida(1)
  }

  return (
    <div>
      <div className={estilos.anadir}>
        {existencias > 0 && (
          <ElegirCantidad pedida={pedida} existencias={existencias} llevas={llevas} alPedir={setPedida} />
        )}
        <div className={estilos.boton}>
          <BotonCarrito
            producto={producto}
            varianteId={varianteId}
            cantidad={ajustarCantidad(pedida, existencias, llevas).cantidad}
          />
        </div>
      </div>
      <div className={estilos.despues}>
        <BotonGuardar producto={producto} />
        {llevas > 0 && (
          <Link to={rutas.carrito} className={`boton boton--claro ${estilos.verCarrito}`}>
            Ver el carrito
          </Link>
        )}
      </div>
    </div>
  )
}
