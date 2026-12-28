import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react'

/** Lleva el foco a un control cuando aparece, también si vuelve antes de haber terminado de irse. */
export function useFoco<T extends HTMLElement = HTMLButtonElement>(activo: boolean) {
  const control = useRef<T>(null)
  useEffect(() => {
    if (activo) control.current?.focus()
  }, [activo])
  return control
}

/** Con Intro mantenido, el foco salta de «Quitar» a lo que ocupa su sitio y la repetición lo pulsaría. */
export function sinRepetir(e: KeyboardEvent) {
  if (e.repeat) e.preventDefault()
}

/** El foco está en algo que se está yendo. */
const focoRetirado = () => Boolean(document.activeElement?.closest('[inert]'))

/**
 * Si al cambiar `lista` desaparece lo que tenía el foco y nadie lo recoge, se sigue desde el elemento que lleve
 * esta referencia y no desde el principio de la página. Pasa cuando el cambio viene de otra pestaña; si es de esta,
 * lo recoge `useFoco` en la fila, cuyo efecto va antes.
 */
export function useRecogerFoco<T extends HTMLElement>(lista: unknown) {
  const destino = useRef<T>(null)
  // Se mira antes de pintar: después el navegador ya lo ha soltado y no se sabe si había algo enfocado.
  const perdido = useRef(false)
  useLayoutEffect(() => {
    perdido.current = focoRetirado()
  }, [lista])
  useEffect(() => {
    if (!perdido.current) return
    perdido.current = false
    if (document.activeElement === document.body || focoRetirado()) destino.current?.focus({ preventScroll: true })
  }, [lista])
  return destino
}
