import { expect, test } from 'vitest'
import { articuloDe, categorias, productos } from '../../productos'
import { rutas } from '../../tienda/rutas'
import { buscar, escribirFiltros, filtrosPuestos, leerFiltros, marcas, sinFiltros, type Filtros } from './filtros'

const leer = (consulta: string) => leerFiltros(new URLSearchParams(consulta))
const con = (parte: Partial<Filtros>) => buscar({ ...sinFiltros, ...parte })
const ids = (parte: Partial<Filtros>) => con(parte).map(({ producto }) => producto.id)

test('sin filtros salen todos, en el orden de los datos', () => {
  expect(ids({})).toEqual(productos.map(({ id }) => id))
})

test.each([
  ['olimpica', ['barra-olimpica-20', 'barra-olimpica-15', 'mancuerna-carga']],
  ['  BARRA   OLÍMPICA ', ['barra-olimpica-20', 'barra-olimpica-15']],
  ['barra 15', ['barra-olimpica-15']],
  ['barra 20kg', ['barra-olimpica-20']],
  ['Barra de 15KG.', ['barra-olimpica-15']],
  ['barra 2.5kg', []],
  ['tarugo. bancos', ['banco-plegable']],
  ['...', []],
  ['bancos planos', ['banco-plano']],
  ['mancuernas hexagonales', ['mancuerna-hexagonal']],
  ['cinturon', ['cinturon-levantamiento']],
  ['tarugo bancos', ['banco-plegable']],
  ['bancos de tarugo', ['banco-plegable']],
  ['barras de Malacate', ['barra-olimpica-20', 'barra-olimpica-15', 'barra-z']],
  ['un banco para la', ['banco-plano', 'banco-regulable', 'banco-declinado', 'banco-plegable']],
  ['natación de tarugo', []],
  ['z', ['barra-z']],
  ['natación', []],
  ['¿?', []],
])('buscar «%s»', (texto, esperados) => {
  expect(ids({ texto })).toEqual(esperados)
})

test('busca por marca y por categoría', () => {
  for (const { id, nombre } of marcas) expect(ids({ texto: nombre })).toEqual(ids({ marcas: [id] }))
  // «Barras» también está en el nombre de los cierres: puede haber más, no menos.
  for (const { id, nombre } of categorias) {
    expect(ids({ texto: nombre })).toEqual(expect.arrayContaining(ids({ categorias: [id] })))
  }
})

test('dentro de un filtro vale cualquier opción y entre filtros hay que cumplirlos todos', () => {
  expect(ids({ categorias: ['discos', 'bancos'], marcas: ['tarugo', 'pedernal'] })).toEqual([
    'disco-olimpico-goma',
    'disco-hierro-fundido',
    'disco-tecnico',
    'juego-discos-fraccionados',
    'banco-declinado',
    'banco-plegable',
  ])
  expect(ids({ texto: 'disco', categorias: ['discos'], marcas: ['tarugo'], hasta: 30, disponibles: true })).toEqual([
    'disco-tecnico',
  ])
})

test('«solo disponibles» quita lo que está agotado del todo', () => {
  const agotados = productos.filter(({ existencias }) => existencias === 0).map(({ id }) => id)
  expect(agotados.length).toBeGreaterThan(0)
  expect(ids({ disponibles: true })).toEqual(productos.map(({ id }) => id).filter((id) => !agotados.includes(id)))
})

test('el precio incluye los dos extremos', () => {
  expect(ids({ desde: 249, hasta: 249 })).toEqual(['barra-olimpica-20'])
  expect(ids({ desde: 250 })).toEqual(['banco-regulable'])
  expect(ids({ hasta: 9 })).toEqual(['disco-hierro-fundido', 'par-mancuernas-vinilo'])
})

test('el producto se enseña con una variante que cumple el precio', () => {
  const goma = (parte: Partial<Filtros>) => con({ texto: 'disco olimpico goma', ...parte })[0]
  expect(goma({})).toMatchObject({ varianteId: '5kg', precio: 3400 })
  expect(goma({ desde: 80 })).toMatchObject({ varianteId: '20kg', precio: 8900 })
  // La de 15 kg cuesta $69 y está agotada.
  expect(goma({ desde: 60, hasta: 70 })).toMatchObject({ varianteId: '15kg', precio: 6900 })
  expect(goma({ desde: 60, hasta: 70, disponibles: true })).toBeUndefined()
  // Entre una agotada y otra con existencias, la que se puede comprar.
  expect(goma({ desde: 60, hasta: 100 })).toMatchObject({ varianteId: '20kg' })
})

test('ningún resultado enseña un precio fuera de lo pedido ni una variante agotada', () => {
  for (let desde = 0; desde < 260; desde += 20) {
    for (const { producto, varianteId, precio } of con({ desde, hasta: desde + 30, disponibles: true })) {
      const articulo = articuloDe(producto, varianteId)!
      expect(articulo.precio).toBe(precio)
      expect(precio).toBeGreaterThanOrEqual(desde * 100)
      expect(precio).toBeLessThanOrEqual((desde + 30) * 100)
      expect(articulo.existencias).toBeGreaterThan(0)
    }
  }
})

test('ordena por precio en los dos sentidos y por nombre, sin perder ninguno', () => {
  const precios = con({ orden: 'precio-asc' }).map(({ precio }) => precio)
  expect(precios).toHaveLength(productos.length)
  expect(precios).toEqual([...precios].sort((a, b) => a - b))
  expect(con({ orden: 'precio-desc' }).map(({ precio }) => precio)).toEqual([...precios].reverse())

  const nombres = con({ orden: 'nombre' }).map(({ producto }) => producto.nombre)
  expect(nombres).toHaveLength(productos.length)
  expect(nombres[0]).toBe('Banco declinado')
  // 15 antes que 20, y las tildes no cambian el sitio.
  expect(nombres.filter((nombre) => nombre.startsWith('Barra'))).toEqual([
    'Barra hexagonal',
    'Barra olímpica de 15 kg',
    'Barra olímpica de 20 kg',
    'Barra Z',
  ])
})

test('el orden se combina con los filtros', () => {
  expect(ids({ categorias: ['bancos'], hasta: 140, orden: 'precio-desc' })).toEqual([
    'banco-plano',
    'banco-declinado',
    'banco-plegable',
  ])
})

test('todo lo elegido va y vuelve por la dirección', () => {
  const todo: Filtros = {
    texto: 'Barra olímpica & más',
    categorias: ['discos', 'pesas-rusas'],
    marcas: ['pedernal', 'tarugo'],
    desde: 20,
    hasta: 120,
    disponibles: true,
    orden: 'precio-desc',
  }
  expect(leer(escribirFiltros(todo).toString())).toEqual(todo)
  expect(escribirFiltros(sinFiltros).toString()).toBe('')
  expect(leer('')).toEqual(sinFiltros)
})

test('los enlaces de categoría de la tienda se entienden', () => {
  for (const { id } of categorias) {
    expect(leer(rutas.categoria(id).split('?')[1]!)).toEqual({ ...sinFiltros, categorias: [id] })
  }
})

test.each([
  'categoria=piscinas&marca=nadie&desde=barato&hasta=-5&disponibles=quizas&orden=azar',
  'categoria=&marca=&desde=&hasta=&buscar=&orden=',
  'desde=1.5&hasta=1e3',
  'categoria=__proto__&orden=constructor&otra=cosa',
  'buscar=%20%20&hasta=99999&desde=0',
])('lo inventado se ignora: %s', (consulta) => {
  expect(leer(consulta)).toEqual(sinFiltros)
})

test('de una dirección a medias se queda con lo que vale', () => {
  expect(leer('categoria=piscinas&categoria=Discos&categoria=discos&orden=azar&marca=TARUGO')).toEqual({
    ...sinFiltros,
    categorias: ['discos'],
    marcas: ['tarugo'],
  })
  expect(leer('desde=100&hasta=50')).toMatchObject({ desde: 50, hasta: 100 })
  expect(leer(`buscar=${'a'.repeat(500)}`).texto).toHaveLength(60)
})

test('cada filtro puesto se quita solo a sí mismo', () => {
  const puestos = filtrosPuestos(
    leer('buscar=disco&categoria=discos&categoria=barras&marca=tarugo&desde=20&hasta=90&disponibles=si&orden=nombre'),
  )
  const nombres = puestos.map(({ nombre }) => nombre)
  expect(nombres).toEqual(['«disco»', 'Discos', 'Barras', 'Tarugo', 'De $20 a $90', 'Solo disponibles'])
  for (const { nombre, sin } of puestos) {
    expect(filtrosPuestos(sin).map((puesto) => puesto.nombre)).toEqual(nombres.filter((otro) => otro !== nombre))
    expect(sin.orden).toBe('nombre')
  }
  expect(filtrosPuestos({ ...sinFiltros, orden: 'nombre' })).toEqual([])
})
