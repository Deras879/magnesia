import type { Linea } from '../../tienda/carrito'

/** Una línea quitada en esta visita, que se puede devolver. */
export type Quitada = {
  linea: Linea
  /** Las claves de todo lo que tenía delante, quitado o no. */
  delante: readonly string[]
}

export type Fila = { linea: Linea; quitada: boolean }

/** Lo que hay en el carrito, con lo quitado en el hueco que dejó. */
export function juntarFilas(lineas: readonly Linea[], quitadas: readonly Quitada[]): Fila[] {
  const filas: Fila[] = lineas.map((linea) => ({ linea, quitada: false }))
  // En el orden en que se quitaron: lo que falte delante de una se quitó después y entra en su turno.
  for (const { linea, delante } of quitadas) {
    const sitio = filas.findLastIndex((fila) => delante.includes(fila.linea.clave)) + 1
    filas.splice(sitio, 0, { linea, quitada: true })
  }
  return filas
}

/** El sitio que le toca en el carrito a una línea quitada: cuántas quedan por delante. */
export function sitioDe(filas: readonly Fila[], clave: string) {
  const i = filas.findIndex((fila) => fila.linea.clave === clave)
  return filas.slice(0, i).filter((fila) => !fila.quitada).length
}
