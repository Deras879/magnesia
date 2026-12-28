/** Valores de movimiento para `motion/react`. Cuándo usar cada uno, en DESIGN.md. */

/** Frena largo: para entrar, salir y recolocarse. */
export const ASIENTA = [0.16, 1, 0.3, 1] as const

/** Un disco que corre por la barra y topa con el de al lado. */
export const DISCO = { type: 'spring', stiffness: 380, damping: 34 } as const

/** Marcas pequeñas que confirman algo. */
export const REBOTE = { type: 'spring', stiffness: 500, damping: 22 } as const

/** Cuando algo no se puede hacer. */
export const SACUDIDA = { x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.32 } }

/** Segundos de espera de la pieza `i`. Un grupo entero ha empezado antes de 0,45 s. */
export const turno = (i: number, total: number, paso = 0.05) =>
  total > 1 ? i * Math.min(paso, 0.45 / (total - 1)) : 0
