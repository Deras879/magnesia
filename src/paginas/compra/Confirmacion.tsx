import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { BarraCargada } from '../../componentes/BarraCargada'
import { calcularCarrito } from '../../tienda/carrito'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'
import estilos from './Compra.module.css'
import { almacenPedido } from './pedido'
import { Resumen } from './Resumen'

/** Solo enseña el último pedido: entrar o recargar no hace ninguno. */
export function Confirmacion() {
  useTitulo('Pedido hecho')
  const pedido = almacenPedido.useValor()
  const [enBarra] = useState(() => calcularCarrito(pedido?.lineas ?? []).lineas)
  if (!pedido) return <Navigate to={rutas.carrito} replace />

  return (
    <div className={`contenido ${estilos.pagina}`}>
      <h1>Pedido hecho</h1>
      <BarraCargada lineas={enBarra} cerrada />
      <div className={estilos.columnas}>
        <div className={estilos.hecho}>
          <p className={estilos.numero}>
            Número de pedido <strong>{pedido.numero}</strong>
          </p>
          <p>
            El pago simulado se ha aceptado. No se ha cobrado nada, y no te llegará ningún paquete ni ningún correo.
          </p>
          <p>
            Tus datos de entrega ya se han borrado. Este resumen se queda en esta pestaña hasta que la cierres o hagas
            otro pedido.
          </p>
          <Link to={rutas.catalogo} className="boton">
            Ver el catálogo
          </Link>
        </div>
        <section aria-labelledby="resumen" className={estilos.lado}>
          <h2 id="resumen">Resumen</h2>
          <Resumen lineas={pedido.lineas} envio={pedido.envio} />
          <p className={estilos.menor}>{pedido.envio.detalle}. El envío también es simulado.</p>
        </section>
      </div>
    </div>
  )
}
