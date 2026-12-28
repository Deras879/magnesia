/** Lo que se elige en la página para ver los dos caminos. */
export type Prueba = 'aceptado' | 'rechazado'

/** Lo bastante para que se vea la espera que tendría un pago de verdad. */
const ESPERA_MS = 900

/** Simula un cobro. Una pasarela real iría aquí: recibe el importe en céntimos y dice si se ha aceptado. */
export function cobrar(importe: number, prueba: Prueba): Promise<{ aceptado: boolean }> {
  if (!Number.isInteger(importe) || importe <= 0) return Promise.reject(new Error(`Importe no válido: ${importe}`))
  return new Promise((resolver) => setTimeout(() => resolver({ aceptado: prueba === 'aceptado' }), ESPERA_MS))
}
