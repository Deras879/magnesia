import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { useState, type ReactNode, type Ref } from 'react'
import { ASIENTA } from '../estilos/movimiento'
import type { Producto } from '../productos'
import estilos from './RejillaProductos.module.css'
import { TarjetaProducto } from './TarjetaProducto'

type Props = {
  productos: readonly Producto[]
  /** Con qué variante empieza cada producto, por su identificador. */
  variantes?: ReadonlyMap<string, string | undefined>
  /** Ver `TarjetaProducto`. */
  criterio?: string
}

/**
 * Lista de tarjetas: una por fila en móvil, dos en tableta y tres o cuatro en escritorio.
 * Si cambia la lista, lo que sale se desvanece y lo que queda se desliza a su sitio.
 */
export function RejillaProductos({ productos, variantes, criterio }: Props) {
  // Las primeras tarjetas llegan con la página, no por su cuenta.
  const [primeros] = useState(productos)
  return (
    <ul className={estilos.rejilla}>
      <AnimatePresence mode="popLayout">
        {productos.map((producto) => (
          <Hueco key={producto.id} llega={productos !== primeros}>
            <TarjetaProducto producto={producto} variante={variantes?.get(producto.id)} criterio={criterio} />
          </Hueco>
        ))}
      </AnimatePresence>
    </ul>
  )
}

function Hueco({ llega, children, ref }: { llega: boolean; children: ReactNode; ref?: Ref<HTMLLIElement> }) {
  const sigue = useIsPresent()
  const quieto = useReducedMotion()
  return (
    <motion.li
      ref={ref}
      // Mientras se desvanece ya no cuenta: ni foco, ni clic, ni lector de pantalla.
      inert={!sigue}
      layout="position"
      initial={llega && { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: quieto ? 0 : 0.14 } }}
      transition={{ duration: 0.28, ease: ASIENTA }}
    >
      {children}
    </motion.li>
  )
}
