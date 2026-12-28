import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useRecogerFoco } from '../../componentes/foco'
import { HuecoFila } from '../../componentes/HuecoFila'
import { Vacio } from '../../componentes/Vacio'
import { ASIENTA } from '../../estilos/movimiento'
import { devolverDeseo, quitarDeseo, useDeseos } from '../../tienda/deseos'
import { juntarFilas, sitioDe, type Quitada } from '../../tienda/filas'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'
import estilos from './Deseos.module.css'
import { FilaDeseo, type Deseo } from './FilaDeseo'

/** Lo que ha salido de la lista en esta visita y si ha sido hacia el carrito. */
type Retirado = Quitada<Deseo> & { pasado: boolean }

export function Deseos() {
  useTitulo('Deseos')
  const guardados = useDeseos()
  // Se guardan del más antiguo al más reciente y se enseñan al revés.
  const deseos = useMemo(() => guardados.map((producto): Deseo => ({ clave: producto.id, producto })).reverse(), [guardados])
  const [retirados, setRetirados] = useState<readonly Retirado[]>([])
  const [elegidas, setElegidas] = useState<Readonly<Record<string, string>>>({})
  const [devuelto, setDevuelto] = useState<string>()
  // Lo que había al llegar entra con la página, no por su cuenta.
  const [primeros] = useState(deseos)
  const titulo = useRecogerFoco<HTMLHeadingElement>(deseos)

  // Lo que se ha vuelto a guardar, por «Deshacer» o desde otra pestaña, ya está en su fila.
  const pendientes = retirados.filter(({ linea }) => !deseos.some(({ clave }) => clave === linea.clave))
  if (pendientes.length !== retirados.length) setRetirados(pendientes)

  const filas = juntarFilas(deseos, pendientes)
  const vacia = deseos.length === 0

  function retirar(linea: Deseo, pasado: boolean) {
    const claves = filas.map((fila) => fila.linea.clave)
    quitarDeseo(linea.clave)
    setRetirados([...pendientes, { linea, pasado, delante: claves.slice(0, claves.indexOf(linea.clave)) }])
    setDevuelto(undefined)
  }

  function devolver({ clave }: Deseo) {
    devolverDeseo(clave, deseos.length - sitioDe(filas, clave))
    setDevuelto(clave)
  }

  return (
    <div className={`contenido ${estilos.pagina}`}>
      <div className={estilos.encabezado}>
        <h1 ref={titulo} tabIndex={-1}>
          Deseos
        </h1>
        {!vacia && (
          <p>{deseos.length === 1 ? '1 producto guardado.' : `${deseos.length} productos. Primero, lo último que guardaste.`}</p>
        )}
      </div>
      {filas.length > 0 && (
        // Sin viñetas, Safari deja de anunciarla como lista: `role` se lo devuelve.
        <ul role="list" aria-label="Productos guardados" className={estilos.lista}>
          <AnimatePresence mode="popLayout">
            {filas.map(({ linea, quitada }) => (
              <HuecoFila key={linea.clave} llega={deseos !== primeros}>
                <FilaDeseo
                  deseo={linea}
                  estado={!quitada ? 'guardado' : pendientes.find((r) => r.linea === linea)?.pasado ? 'pasado' : 'quitado'}
                  elegida={elegidas[linea.clave]}
                  enfocar={devuelto === linea.clave}
                  alElegir={(variante) => setElegidas({ ...elegidas, [linea.clave]: variante })}
                  alPasar={() => retirar(linea, true)}
                  alQuitar={() => retirar(linea, false)}
                  alDevolver={() => devolver(linea)}
                />
              </HuecoFila>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {vacia && (
        <motion.section
          layout="position"
          transition={{ duration: 0.28, ease: ASIENTA }}
          className={estilos.vacia}
          data-sube={primeros.length > 0 || undefined}
        >
          <Vacio
            titulo="No tienes nada guardado"
            acciones={
              <Link to={rutas.catalogo} className="boton">
                Ver el catálogo
              </Link>
            }
          >
            Esta lista es para lo que te interesa y todavía no vas a comprar. Pulsa el corazón de un producto y se queda
            aquí, en este navegador, hasta que lo quites o lo pases al carrito.
          </Vacio>
        </motion.section>
      )}
    </div>
  )
}
