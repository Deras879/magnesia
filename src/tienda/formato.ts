const dolares = new Intl.NumberFormat('es-US', { style: 'currency', currency: 'USD' })
const kilos = new Intl.NumberFormat('es-US', { maximumFractionDigits: 2 })

/** 12900 → «$129.00» */
export const formatearPrecio = (centimos: number) => dolares.format(centimos / 100)

/** 2.5 → «2.5 kg» */
export const formatearPeso = (pesoKg: number) => `${kilos.format(pesoKg)} kg`
