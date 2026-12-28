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

/** Deshace un «quitar»: el producto vuelve a su sitio. Si ya está otra vez, no lo mueve. */
export function devolverDeseo(id: string, sitio: number) {
  const ids = almacenDeseos.leer()
  if (!ids.includes(id)) almacenDeseos.guardar([...ids.slice(0, sitio), id, ...ids.slice(sitio)])
}

export const useEnDeseos = (id: string) => almacenDeseos.useValor().includes(id)

/** Los productos guardados, del más antiguo al más reciente. */
export function useDeseos() {
  const ids = almacenDeseos.useValor()
  return useMemo(() => ids.flatMap((id) => buscarProducto(id) ?? []), [ids])
}
