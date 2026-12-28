import { useSyncExternalStore } from 'react'

/**
 * Un valor guardado en `localStorage` y compartido por toda la página y entre pestañas.
 * `validar` recibe lo que haya guardado, sea lo que sea, y devuelve siempre un valor útil.
 * Con `() => sessionStorage` es solo de esta pestaña y se borra al cerrarla.
 */
export function crearAlmacen<T>(clave: string, validar: (dato: unknown) => T, donde: () => Storage = () => localStorage) {
  const oyentes = new Set<() => void>()
  let valor = leerGuardado()

  function leerGuardado(): T {
    try {
      return validar(JSON.parse(donde().getItem(clave) ?? 'null'))
    } catch {
      // Texto que no es JSON, o navegador con el almacenamiento bloqueado.
      return validar(null)
    }
  }

  function avisar() {
    for (const oyente of oyentes) oyente()
  }

  /** Vuelve a leer lo guardado: lo usa el cambio desde otra pestaña, y las pruebas. */
  function recargar() {
    valor = leerGuardado()
    avisar()
  }

  // `key` es null cuando otra pestaña borra todo el almacenamiento.
  window.addEventListener('storage', (evento) => {
    if (evento.key === clave || evento.key === null) recargar()
  })

  function guardar(nuevo: T) {
    valor = nuevo
    try {
      donde().setItem(clave, JSON.stringify(nuevo))
    } catch {
      // Sin espacio o sin permiso: el cambio vale mientras la página siga abierta.
    }
    avisar()
  }

  function suscribir(oyente: () => void) {
    oyentes.add(oyente)
    return () => oyentes.delete(oyente)
  }

  const leer = () => valor

  return { leer, guardar, recargar, useValor: () => useSyncExternalStore(suscribir, leer) }
}
