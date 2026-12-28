import { articuloDe, categorias, productos, varianteInicial, type CategoriaId, type Producto } from '../../productos'

export const ordenes = [
  { id: 'categoria', nombre: 'Por categoría' },
  { id: 'precio-asc', nombre: 'Más baratos' },
  { id: 'precio-desc', nombre: 'Más caros' },
  { id: 'nombre', nombre: 'Nombre, de A a Z' },
] as const

export type Orden = (typeof ordenes)[number]['id']

/** Lo que se elige en el catálogo. Un producto cumple todos los filtros; dentro de uno, le vale cualquier opción. */
export type Filtros = {
  texto: string
  categorias: readonly CategoriaId[]
  /** Identificadores de `marcas`. */
  marcas: readonly string[]
  /** En dólares enteros, los dos incluidos. */
  desde?: number
  hasta?: number
  disponibles: boolean
  orden: Orden
}

export const sinFiltros: Filtros = { texto: '', categorias: [], marcas: [], disponibles: false, orden: 'categoria' }

export const LARGO_TEXTO = 60

/** Sin mayúsculas ni tildes: «Olímpica» → «olimpica». */
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export const marcas = [...new Set(productos.map((producto) => producto.marca))]
  .sort((a, b) => a.localeCompare(b, 'es'))
  .map((nombre) => ({ id: normalizar(nombre), nombre }))

const preciosDe = (producto: Producto) =>
  producto.variantes?.map((v) => articuloDe(producto, v.id)!.precio) ?? [producto.precio]

/** Fin de la escala de precios, en dólares: el producto más caro, redondeado a la decena de arriba. */
export const PRECIO_TOPE = Math.ceil(Math.max(...productos.flatMap(preciosDe)) / 1000) * 10

// ---------- Dirección ----------

const dolares = (texto: string | null) => (texto && /^\d{1,6}$/.test(texto) ? Number(texto) : undefined)

export const recortar = (texto: string) => texto.trim().slice(0, LARGO_TEXTO).trim()

/** Lo que no se entiende se ignora, y lo demás sigue valiendo. */
export function leerFiltros(parametros: URLSearchParams): Filtros {
  const pedidas = (clave: string) => new Set(parametros.getAll(clave).map(normalizar))
  const deCategoria = pedidas('categoria')
  const deMarca = pedidas('marca')

  let desde = dolares(parametros.get('desde'))
  let hasta = dolares(parametros.get('hasta'))
  if (desde !== undefined && hasta !== undefined && desde > hasta) [desde, hasta] = [hasta, desde]

  return {
    texto: recortar(parametros.get('buscar') ?? ''),
    categorias: categorias.filter(({ id }) => deCategoria.has(id)).map(({ id }) => id),
    marcas: marcas.filter(({ id }) => deMarca.has(id)).map(({ id }) => id),
    // En los extremos de la escala no filtran nada.
    desde: desde || undefined,
    hasta: hasta !== undefined && hasta < PRECIO_TOPE ? hasta : undefined,
    disponibles: parametros.get('disponibles') === 'si',
    orden: ordenes.find(({ id }) => id === parametros.get('orden'))?.id ?? sinFiltros.orden,
  }
}

/** Solo escribe lo que se ha elegido: sin filtros, la dirección queda limpia. */
export function escribirFiltros(filtros: Filtros): URLSearchParams {
  const parametros = new URLSearchParams()
  if (filtros.texto) parametros.set('buscar', filtros.texto)
  for (const id of filtros.categorias) parametros.append('categoria', id)
  for (const id of filtros.marcas) parametros.append('marca', id)
  if (filtros.desde !== undefined) parametros.set('desde', String(filtros.desde))
  if (filtros.hasta !== undefined) parametros.set('hasta', String(filtros.hasta))
  if (filtros.disponibles) parametros.set('disponibles', 'si')
  if (filtros.orden !== sinFiltros.orden) parametros.set('orden', filtros.orden)
  return parametros
}

// ---------- Búsqueda ----------

/** Números y letras van aparte, para que «20kg» sea lo mismo que «20 kg». El punto solo cuenta entre cifras. */
const palabrasDe = (texto: string): string[] => normalizar(texto).match(/\d+(?:\.\d+)?|[a-z]+/g) ?? []

/** «planos» también encuentra «plano», y «hexagonales», «hexagonal». */
const sinPlural = (palabra: string) => (palabra.length > 3 ? palabra.replace(/(?<=[^aeiou])es$|s$/, '') : palabra)

/** Unen las demás y no dicen qué se busca: «bancos de tarugo» es «bancos tarugo». */
const DE_ENLACE = new Set('de del con para por en y el la los las un una unos unas'.split(' '))

const indice = new Map(
  productos.map((producto) => {
    const categoria = categorias.find(({ id }) => id === producto.categoria)!
    return [producto.id, palabrasDe(`${producto.nombre} ${producto.marca} ${categoria.nombre}`)]
  }),
)

/** Cada palabra buscada, menos las de enlace, tiene que empezar alguna del nombre, la marca o la categoría. */
function coincide(producto: Producto, texto: string) {
  if (!texto) return true
  const todas = palabrasDe(texto)
  const conSentido = todas.filter((palabra) => !DE_ENLACE.has(palabra))
  // Si solo hay palabras de enlace, se buscan: puede ser el principio de otra, como «la» o «de».
  const buscadas = (conSentido.length > 0 ? conSentido : todas).map(sinPlural)
  return buscadas.length > 0 && buscadas.every((b) => indice.get(producto.id)!.some((p) => p.startsWith(b)))
}

export type Resultado = {
  producto: Producto
  /** La variante que cumple los filtros y con la que se enseña el producto. */
  varianteId?: string
  /** El de esa variante, en céntimos. Se ordena por él porque es el que se ve. */
  precio: number
}

/**
 * El precio y las existencias se miran juntos en cada variante: un disco con 5 kg a $34 disponible
 * y 15 kg a $69 agotado no sale al pedir disponibles de $60 a $70.
 */
function resultadoDe(producto: Producto, { desde = 0, hasta = Infinity, disponibles }: Filtros): Resultado[] {
  const existenciasDe = (varianteId?: string) => articuloDe(producto, varianteId)!.existencias
  const validas = [varianteInicial(producto), ...(producto.variantes?.map((v) => v.id) ?? [])].filter((id) => {
    const { precio } = articuloDe(producto, id)!
    return precio >= desde * 100 && precio <= hasta * 100 && (!disponibles || existenciasDe(id) > 0)
  })
  if (validas.length === 0) return []
  // Mejor una que se pueda comprar.
  const varianteId = validas.find((id) => existenciasDe(id) > 0) ?? validas[0]
  return [{ producto, varianteId, precio: articuloDe(producto, varianteId)!.precio }]
}

const comparar: Record<Orden, ((a: Resultado, b: Resultado) => number) | undefined> = {
  categoria: undefined, // Los datos ya vienen así.
  'precio-asc': (a, b) => a.precio - b.precio,
  'precio-desc': (a, b) => b.precio - a.precio,
  nombre: (a, b) => a.producto.nombre.localeCompare(b.producto.nombre, 'es', { numeric: true }),
}

export function buscar(filtros: Filtros): Resultado[] {
  const resultados = productos
    .filter(
      (producto) =>
        (filtros.categorias.length === 0 || filtros.categorias.includes(producto.categoria)) &&
        (filtros.marcas.length === 0 || filtros.marcas.includes(normalizar(producto.marca))) &&
        coincide(producto, filtros.texto),
    )
    .flatMap((producto) => resultadoDe(producto, filtros))
  const orden = comparar[filtros.orden]
  return orden ? resultados.sort(orden) : resultados
}

// ---------- Filtros puestos ----------

export function describirPrecio(desde?: number, hasta?: number) {
  if (desde !== undefined && hasta !== undefined) return `De $${desde} a $${hasta}`
  if (desde !== undefined) return `Desde $${desde}`
  if (hasta !== undefined) return `Hasta $${hasta}`
  return 'Cualquier precio'
}

export type Puesto = {
  clave: string
  nombre: string
  /** Los mismos filtros sin este. */
  sin: Filtros
}

/** Los filtros puestos, uno a uno. El orden no cuenta: no esconde nada. */
export function filtrosPuestos(filtros: Filtros): Puesto[] {
  const puestos: Puesto[] = []
  if (filtros.texto) puestos.push({ clave: 'buscar', nombre: `«${filtros.texto}»`, sin: { ...filtros, texto: '' } })
  for (const { id, nombre } of categorias) {
    if (!filtros.categorias.includes(id)) continue
    const quedan = filtros.categorias.filter((otra) => otra !== id)
    puestos.push({ clave: `categoria:${id}`, nombre, sin: { ...filtros, categorias: quedan } })
  }
  for (const { id, nombre } of marcas) {
    if (!filtros.marcas.includes(id)) continue
    const quedan = filtros.marcas.filter((otra) => otra !== id)
    puestos.push({ clave: `marca:${id}`, nombre, sin: { ...filtros, marcas: quedan } })
  }
  if (filtros.desde !== undefined || filtros.hasta !== undefined) {
    puestos.push({
      clave: 'precio',
      nombre: describirPrecio(filtros.desde, filtros.hasta),
      sin: { ...filtros, desde: undefined, hasta: undefined },
    })
  }
  if (filtros.disponibles) {
    puestos.push({ clave: 'disponibles', nombre: 'Solo disponibles', sin: { ...filtros, disponibles: false } })
  }
  return puestos
}
