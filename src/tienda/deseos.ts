import { useMemo } from 'react'
import { buscarProducto } from '../productos'
import { crearAlmacen } from './almacen'

function validar(dato: unknown): string[] {
  if (!Array.isArray(dato)) return []
  const ids = dato.filter((id): id is string => typeof id === 'string' && Boolean(buscarProducto(id)))
  return [...new Set(ids)]
}

/** Identificadores de producto, en el orden en que se guardaron. */
export const almacenDeseos = crearAlmacen('magnesia:deseos', validar)

export function guardarDeseo(id: string) {
  const ids = almacenDeseos.leer()
  if (buscarProducto(id) && !ids.includes(id)) almacenDeseos.guardar([...ids, id])
}

export function quitarDeseo(id: string) {
  almacenDeseos.guardar(almacenDeseos.leer().filter((otro) => otro !== id))
}

export const useEnDeseos = (id: string) => almacenDeseos.useValor().includes(id)

/** Los productos guardados. */
export function useDeseos() {
  const ids = almacenDeseos.useValor()
  return useMemo(() => ids.flatMap((id) => buscarProducto(id) ?? []), [ids])
}
