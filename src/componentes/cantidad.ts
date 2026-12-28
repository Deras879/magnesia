/** Lo que se puede añadir de lo que se ha pedido y, si no coincide, por qué. */
export function ajustarCantidad(pedida: number | null, existencias: number, llevas: number) {
  // Con todo en el carrito se queda en 1: el botón ya explica que no hay más.
  const tope = Math.max(existencias - llevas, 1)
  const cantidad = Math.min(Math.max(pedida ?? 1, 1), tope)
  let motivo: string | undefined
  if (pedida !== null && pedida < 1) motivo = 'Lo mínimo es 1.'
  else if (pedida !== null && pedida > tope) {
    if (llevas === 0) motivo = `Solo hay ${existencias}.`
    else if (llevas >= existencias) motivo = existencias === 1 ? 'Ya llevas la única.' : 'Ya las llevas todas.'
    else motivo = `Solo hay ${existencias} y ya llevas ${llevas}.`
  }
  return { cantidad, tope, motivo }
}

/** Cuántas quedan o cuántas se llevan ya. Tras un intento fallido, por qué no se ha podido añadir. */
export function estadoEscrito(existencias: number, llevas: number, cantidad: number, rechazado: boolean) {
  if (existencias === 0) return rechazado ? 'No queda ninguna unidad' : 'Sin existencias'
  if (llevas >= existencias) {
    return existencias === 1 ? 'Ya llevas la única que hay' : `Ya llevas las ${existencias} que hay`
  }
  const resto = existencias - llevas
  if (rechazado && cantidad > resto) return resto === 1 ? 'Solo queda 1 más' : `Solo quedan ${resto} más`
  if (llevas > 0) return `Llevas ${llevas} de ${existencias}`
  return existencias === 1 ? 'Queda 1' : `Quedan ${existencias}`
}
