type ConClave = { clave: string }

/** Algo quitado de una lista en esta visita, que deja una nota en su hueco. */
export type Quitada<T extends ConClave> = {
  linea: T
  /** Las claves de todo lo que tenía delante, quitado o no. */
  delante: readonly string[]
}

export type Fila<T extends ConClave> = { linea: T; quitada: boolean }

/** Lo que hay en la lista, con lo quitado en el hueco que dejó. */
export function juntarFilas<T extends ConClave>(lineas: readonly T[], quitadas: readonly Quitada<T>[]): Fila<T>[] {
  const filas: Fila<T>[] = lineas.map((linea) => ({ linea, quitada: false }))
  // En el orden en que se quitaron: lo que falte delante de una se quitó después y entra en su turno.
  for (const { linea, delante } of quitadas) {
    const sitio = filas.findLastIndex((fila) => delante.includes(fila.linea.clave)) + 1
    filas.splice(sitio, 0, { linea, quitada: true })
  }
  return filas
}

/** El sitio que le toca al volver a una línea quitada: cuántas quedan por delante. */
export function sitioDe(filas: readonly Fila<ConClave>[], clave: string) {
  const i = filas.findIndex((fila) => fila.linea.clave === clave)
  return filas.slice(0, i).filter((fila) => !fila.quitada).length
}
