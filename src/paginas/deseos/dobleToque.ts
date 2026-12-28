/** Lo que tarda como mucho el segundo toque de un doble toque, en milisegundos. */
const ESPERA = 500
/** Cuánto se puede mover el dedo entre los dos, en píxeles. */
const CERCA = 30

/**
 * Llámala al pulsar algo que cambia de alto una fila. Lo de abajo se mueve y el segundo toque de un doble toque
 * caería en otro producto: se ignora, esté sobre lo que esté. Pulsar en otro sitio responde al momento, y el teclado
 * también, porque sus clics llevan `detail` a 0.
 */
export function ignorarSegundoToque({ detail, clientX, clientY }: Pick<MouseEvent, 'detail' | 'clientX' | 'clientY'>) {
  if (detail === 0) return
  const parar = (e: MouseEvent) => {
    if (e.detail === 0 || Math.hypot(e.clientX - clientX, e.clientY - clientY) > CERCA) return
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  // `mousedown` también: si no, se llevaría el foco o abriría un selector.
  const tipos = ['mousedown', 'click'] as const
  for (const tipo of tipos) window.addEventListener(tipo, parar, true)
  setTimeout(() => {
    for (const tipo of tipos) window.removeEventListener(tipo, parar, true)
  }, ESPERA)
}
