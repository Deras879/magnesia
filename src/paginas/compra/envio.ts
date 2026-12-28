import { useEffect, useState } from 'react'
import type { Linea } from '../../tienda/carrito'
import { servicios, tramos } from './tarifas'

export type OpcionEnvio = {
  id: string
  nombre: string
  detalle: string
  /** En céntimos. */
  precio: number
}

/** Lo que pesa todo junto. Se redondea al gramo: sumando decimales, 5 kg pueden salir 5.000000000000001. */
export const pesoDe = (lineas: readonly Pick<Linea, 'producto' | 'pesoKg' | 'cantidad'>[]) =>
  Math.round(1000 * lineas.reduce((kg, l) => kg + l.pesoKg * (l.producto.piezas ?? 1) * l.cantidad, 0)) / 1000

/**
 * Los envíos posibles con su precio. Ahora sale de una tabla. Es asíncrona para que un transportista real pueda
 * ocupar su sitio sin rehacer la página, que ya sabe esperar y reintentar.
 */
export async function calcularEnvio(pesoKg: number): Promise<OpcionEnvio[]> {
  const { precios } = tramos.find(({ hastaKg }) => pesoKg <= hastaKg)!
  return servicios.map((servicio) => ({ ...servicio, precio: precios[servicio.id] }))
}

type Respuesta = { pesoKg: number; opciones?: OpcionEnvio[] }

/** Las opciones para ese peso. Mientras se calculan no hay ninguna: nunca son las de un peso anterior. */
export function useEnvio(pesoKg: number) {
  const [respuesta, setRespuesta] = useState<Respuesta>()
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    calcularEnvio(pesoKg).then(
      (opciones) => vigente && setRespuesta({ pesoKg, opciones }),
      () => vigente && setRespuesta({ pesoKg }),
    )
    return () => {
      vigente = false
    }
  }, [pesoKg, intento])

  const actual = respuesta?.pesoKg === pesoKg ? respuesta : undefined
  return {
    opciones: actual?.opciones,
    fallo: actual !== undefined && !actual.opciones,
    reintentar() {
      setRespuesta(undefined)
      setIntento(intento + 1)
    },
  }
}
