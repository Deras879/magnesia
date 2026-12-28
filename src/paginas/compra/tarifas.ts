/** Precios de envío inventados, en céntimos de dólar. Para cambiarlos basta con este archivo. */
export const servicios = [
  { id: 'estandar', nombre: 'Estándar', detalle: 'Al portal, de 4 a 6 días' },
  { id: 'rapido', nombre: 'Rápido', detalle: 'Al portal, de 1 a 2 días' },
  { id: 'dentro', nombre: 'Hasta dentro de casa', detalle: 'Hasta tu piso, de 4 a 6 días' },
] as const

type ServicioId = (typeof servicios)[number]['id']

/** De menos a más peso. Cada tramo llega hasta `hastaKg`, incluido; el último no tiene tope. */
export const tramos: readonly { hastaKg: number; precios: Record<ServicioId, number> }[] = [
  { hastaKg: 5, precios: { estandar: 600, rapido: 1100, dentro: 1600 } },
  { hastaKg: 20, precios: { estandar: 1200, rapido: 2100, dentro: 2700 } },
  { hastaKg: 50, precios: { estandar: 2400, rapido: 4200, dentro: 4800 } },
  { hastaKg: 100, precios: { estandar: 4500, rapido: 7900, dentro: 8500 } },
  { hastaKg: 250, precios: { estandar: 8900, rapido: 15900, dentro: 16900 } },
  { hastaKg: Infinity, precios: { estandar: 17900, rapido: 31900, dentro: 33900 } },
]
