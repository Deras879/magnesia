import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { BarraCargada } from '../../componentes/BarraCargada'
import { useRecogerFoco } from '../../componentes/foco'
import { HuecoFila } from '../../componentes/HuecoFila'
import { Vacio } from '../../componentes/Vacio'
import { ASIENTA } from '../../estilos/movimiento'
import { devolverAlCarrito, quitarDelCarrito, useCarrito, type Linea } from '../../tienda/carrito'
import { juntarFilas, sitioDe, type Quitada } from '../../tienda/filas'
import { formatearPrecio } from '../../tienda/formato'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'
import estilos from './Carrito.module.css'
import { FilaCarrito } from './FilaCarrito'

export function Carrito() {
  useTitulo('Carrito')
  const { lineas, unidades, total } = useCarrito()
  const [quitadas, setQuitadas] = useState<readonly Quitada<Linea>[]>([])
  const [devuelta, setDevuelta] = useState<string>()
  // Lo que había al llegar entra con la página, no por su cuenta.
  const [primeras] = useState(lineas)
  const titulo = useRecogerFoco<HTMLHeadingElement>(lineas)

  // Lo que ha vuelto, por «Deshacer» o desde otra pestaña, ya no se puede deshacer.
  const pendientes = quitadas.filter(({ linea }) => !lineas.some(({ clave }) => clave === linea.clave))
  if (pendientes.length !== quitadas.length) setQuitadas(pendientes)

  const filas = juntarFilas(lineas, pendientes)
  const vacio = lineas.length === 0

  function quitar(linea: Linea) {
    const claves = filas.map((fila) => fila.linea.clave)
    quitarDelCarrito(linea.producto.id, linea.variante?.id)
    setQuitadas([...pendientes, { linea, delante: claves.slice(0, claves.indexOf(linea.clave)) }])
    setDevuelta(undefined)
  }

  function devolver({ producto, variante, cantidad, clave }: Linea) {
    devolverAlCarrito({ id: producto.id, variante: variante?.id, cantidad }, sitioDe(filas, clave))
    setDevuelta(clave)
  }

  return (
    <div className={`contenido ${estilos.pagina}`}>
      <h1 ref={titulo} tabIndex={-1}>
        Carrito
      </h1>
      <BarraCargada lineas={lineas} />
      <p role="status" className="solo-lector">
        {vacio ? 'El carrito está vacío.' : `Total del carrito: ${formatearPrecio(total)}`}
      </p>
      <div className={estilos.columnas}>
        {filas.length > 0 && (
          // Sin viñetas, Safari deja de anunciarla como lista: `role` se lo devuelve.
          <ul role="list" aria-label="Productos del carrito" className={estilos.lista}>
            <AnimatePresence mode="popLayout">
              {filas.map(({ linea, quitada }) => (
                <HuecoFila key={linea.clave} llega={lineas !== primeras}>
                  <FilaCarrito
                    linea={linea}
                    quitada={quitada}
                    enfocar={devuelta === linea.clave}
                    alQuitar={() => quitar(linea)}
                    alDevolver={() => devolver(linea)}
                  />
                </HuecoFila>
              ))}
            </AnimatePresence>
          </ul>
        )}
        {/* En móvil está debajo de la lista y se desliza con ella. */}
        <motion.div layout="position" transition={{ duration: 0.28, ease: ASIENTA }} className={estilos.lado}>
          {vacio ? (
            <section className={estilos.vacio} data-sube={primeras.length > 0 || undefined}>
              <Vacio
                titulo="Tu carrito está vacío"
                barra={false}
                acciones={
                  <Link to={rutas.catalogo} className="boton">
                    Ver el catálogo
                  </Link>
                }
              >
                Lo que añadas aparecerá aquí, con su cantidad y el total.
              </Vacio>
            </section>
          ) : (
            <section aria-labelledby="total" className={estilos.resumen}>
              <div className={estilos.total}>
                <h2 id="total">Total</h2>
                <p key={total} className={estilos.cifra}>
                  {formatearPrecio(total)}
                </p>
              </div>
              <p>
                {unidades === 1 ? '1 unidad' : `${unidades} unidades`}. El envío no está sumado: se calcula en la compra.
              </p>
              <Link to={rutas.compra} className="boton">
                Ir a la compra
              </Link>
            </section>
          )}
        </motion.div>
      </div>
    </div>
  )
}
