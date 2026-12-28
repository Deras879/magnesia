import { expect, test, type Page } from '@playwright/test'
import { categorias, productos, productosDe } from '../src/productos'
import { comprobarRuta, enCabecera, sinDesplazamientoHorizontal } from './comun'

const zona = (page: Page) => page.getByRole('region', { name: 'Productos' })
const nombres = (page: Page) => zona(page).getByRole('article').getByRole('heading')
/** El primero de la zona; los demás son los de cada tarjeta. */
const cuenta = (page: Page) => zona(page).getByRole('status').first()
const puestos = (page: Page) => page.getByRole('list', { name: 'Filtros puestos' }).getByRole('button', { name: /^Quitar filtro/ })
const quitar = (page: Page, nombre: string) => page.getByRole('button', { name: `Quitar filtro: ${nombre}`, exact: true })
const buscador = (page: Page) => page.getByRole('searchbox', { name: /Buscar/ })

/** En móvil los filtros están plegados; en escritorio siempre se ven. */
async function abrirFiltros(page: Page) {
  const abrir = page.getByRole('button', { name: /^Filtros/ })
  if (await abrir.isVisible()) await abrir.click()
}

const combinada =
  '/catalogo?categoria=discos&categoria=barras&marca=tarugo&desde=20&hasta=120&disponibles=si&orden=precio-desc'
const deCombinada = ['Juego de discos fraccionados', 'Disco olímpico de goma', 'Disco técnico']

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/catalogo', 'Catálogo')
  await expect(nombres(page)).toHaveCount(productos.length)
  await expect(cuenta(page)).toHaveText('24 productos')
})

test('la dirección puede traer una categoría', async ({ page }) => {
  await comprobarRuta(page, '/catalogo?categoria=pesas-rusas', 'Pesas rusas')
})

test('los enlaces de la portada llegan filtrados', async ({ page }) => {
  for (const { id, nombre } of categorias) {
    await page.goto('/')
    await page.getByRole('navigation', { name: 'Categorías' }).getByRole('link', { name: nombre }).click()
    await expect(page.getByRole('heading', { level: 1, name: nombre, exact: true })).toBeVisible()
    await expect(nombres(page)).toHaveText(productosDe(id).map((producto) => producto.nombre))
    await expect(quitar(page, nombre)).toBeVisible()
  }
})

test('los filtros, la búsqueda y el orden se combinan y quedan en la dirección', async ({ page, context }) => {
  await page.goto('/catalogo')
  await abrirFiltros(page)
  await page.getByRole('checkbox', { name: 'Discos' }).check()
  await page.getByRole('checkbox', { name: 'Barras' }).check()
  await page.getByRole('checkbox', { name: 'Tarugo' }).check()
  await page.getByRole('checkbox', { name: 'Solo disponibles' }).check()
  await page.getByRole('slider', { name: 'Precio mínimo' }).fill('20')
  await expect(page).toHaveURL(/desde=20/)
  await page.getByRole('slider', { name: 'Precio máximo' }).fill('120')
  await page.getByRole('combobox', { name: 'Ordenar' }).selectOption('Más caros')
  await expect(page).toHaveURL(combinada)
  await expect(nombres(page)).toHaveText(deCombinada)
  await expect(cuenta(page)).toHaveText('3 de 24 productos')
  await expect(puestos(page)).toHaveText(['Discos', 'Barras', 'Tarugo', 'De $20 a $120', 'Solo disponibles'])

  await buscador(page).fill('OLIMPICO')
  await expect(nombres(page)).toHaveText(['Disco olímpico de goma'])

  const otra = await context.newPage()
  await otra.goto(page.url())
  await expect(nombres(otra)).toHaveText(['Disco olímpico de goma'])
  await expect(buscador(otra)).toHaveValue('OLIMPICO')
  await expect(otra.getByRole('combobox', { name: 'Ordenar' })).toHaveValue('precio-desc')
})

test('volver desde una ficha conserva los filtros y el sitio', async ({ page }) => {
  await page.goto('/catalogo?marca=malacate&orden=nombre')
  const esperados = await nombres(page).allTextContents()
  const ficha = zona(page).getByRole('link', { name: 'Mancuerna ajustable' })
  await ficha.scrollIntoViewIfNeeded()
  const altura = await page.evaluate(() => scrollY)
  await ficha.click()
  await expect(page).toHaveURL('/producto/mancuerna-ajustable')
  await page.goBack()
  await expect(page).toHaveURL('/catalogo?marca=malacate&orden=nombre')
  await expect(nombres(page)).toHaveText(esperados)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(altura)
})

test('una dirección pegada en la misma pestaña empieza arriba', async ({ page }) => {
  await page.goto('/catalogo')
  await page.evaluate(() => scrollTo(0, 900))
  await page.goto('/catalogo?categoria=bancos')
  await expect(nombres(page)).toHaveCount(4)
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('volver desde una ficha con los filtros abiertos en móvil deja la tarjeta donde estaba', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 1000, 'En escritorio siempre están a la vista.')
  await page.goto('/catalogo')
  const abrir = page.getByRole('button', { name: /^Filtros/ })
  await abrir.tap()
  await page.getByRole('checkbox', { name: 'Tarugo' }).tap()
  await expect(cuenta(page)).toHaveText(/^\d+ de 24/)
  const ficha = zona(page).getByRole('link', { name: 'Disco técnico' })
  const altura = () => ficha.evaluate((el) => Math.round(el.getBoundingClientRect().y))
  await page.waitForTimeout(600) // Que se despliegue el panel y se coloquen las tarjetas.
  await ficha.evaluate((el) => scrollBy(0, el.getBoundingClientRect().y - 300))
  const antes = await altura()
  expect(antes).toBeGreaterThan(250)

  await ficha.tap()
  await expect(page).toHaveURL('/producto/disco-tecnico')
  await page.goBack()
  await expect(abrir).toHaveAttribute('aria-expanded', 'true')
  await expect.poll(altura).toBe(antes)

  await page.reload()
  await expect(abrir).toHaveAttribute('aria-expanded', 'true')
  await expect.poll(altura).toBe(antes)

  // Una visita nueva empieza con ellos plegados.
  await enCabecera(page, 'Catálogo').tap()
  await expect(abrir).toHaveAttribute('aria-expanded', 'false')
})

test('atrás deshace el último filtro', async ({ page }) => {
  await page.goto('/catalogo')
  await abrirFiltros(page)
  await page.getByRole('checkbox', { name: 'Bancos' }).check()
  await expect(nombres(page)).toHaveCount(4)
  await page.goBack()
  await expect(nombres(page)).toHaveCount(productos.length)
  await expect(page.getByRole('checkbox', { name: 'Bancos' })).not.toBeChecked()
})

test('una dirección con filtros inventados muestra el catálogo entero', async ({ page }) => {
  const errores: Error[] = []
  page.on('pageerror', (error) => errores.push(error))
  await page.goto('/catalogo?categoria=piscinas&marca=nadie&desde=barato&hasta=-5&disponibles=quizas&orden=azar&x=%E0%A4%A')
  await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible()
  await expect(nombres(page)).toHaveCount(productos.length)
  await expect(puestos(page)).toHaveCount(0)
  expect(errores).toEqual([])
})

test('los filtros se quitan de uno en uno, con el teclado y sin perder el foco', async ({ page }) => {
  await page.goto('/catalogo?buscar=banco&categoria=bancos&marca=tarugo')
  await quitar(page, 'Bancos').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/catalogo?buscar=banco&marca=tarugo')
  await expect(quitar(page, 'Tarugo')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(quitar(page, '«banco»')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/catalogo')
  await expect(cuenta(page)).toBeFocused()
  await expect(cuenta(page)).toHaveText('24 productos')
  await expect(buscador(page)).toHaveValue('')
})

test('los filtros se quitan todos a la vez y el orden se queda', async ({ page }) => {
  await page.goto(combinada)
  await page.getByRole('button', { name: 'Quitar todos' }).click()
  await expect(page).toHaveURL('/catalogo?orden=precio-desc')
  await expect(nombres(page)).toHaveCount(productos.length)
  await expect(puestos(page)).toHaveCount(0)
})

test('sin resultados explica por qué y ofrece quitar lo que estorba', async ({ page }) => {
  await page.goto('/catalogo?buscar=banco&marca=tarugo&desde=150')
  await expect(cuenta(page)).toHaveText('0 de 24 productos')
  await expect(page.getByRole('heading', { name: 'Nada cumple todo eso' })).toBeVisible()
  // Quitar «banco» no arregla nada, así que no se ofrece.
  await expect(zona(page).getByRole('button', { name: /^Quitar .+\(/ })).toHaveText([
    'Quitar Tarugo (1 producto)',
    'Quitar el precio (1 producto)',
  ])
  await page.getByRole('button', { name: 'Quitar Tarugo (1 producto)' }).click()
  await expect(nombres(page)).toHaveText(['Banco regulable'])
  await expect(cuenta(page)).toBeFocused()

  await buscador(page).fill('zapatillas')
  await quitar(page, 'Desde $150').click()
  await expect(page.getByRole('heading', { name: 'No encontramos «zapatillas»' })).toBeVisible()
  await page.getByRole('button', { name: 'Ver los 24 productos' }).click()
  await expect(nombres(page)).toHaveCount(productos.length)
})

test('buscar un peso sin espacio lo encuentra', async ({ page }) => {
  await page.goto('/catalogo')
  await buscador(page).fill('barra 20kg')
  await expect(nombres(page)).toHaveText(['Barra olímpica de 20 kg'])
})

for (const preferencia of ['no-preference', 'reduce'] as const) {
  test(`el aviso de sin resultados no se pinta sobre las tarjetas, con movimiento ${preferencia}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: preferencia })
    await page.goto('/catalogo?categoria=bancos')
    await page.waitForTimeout(600)
    // En cada fotograma, cuánto se ven a la vez el aviso y la tarjeta más visible.
    const fotogramas = page.evaluate(async () => {
      const vistos: { aviso: number; tarjeta: number }[] = []
      const opacidad = (el: Element | null | undefined) => (el ? Number(getComputedStyle(el).opacity) : 0)
      let fin = Infinity
      while (performance.now() < fin) {
        await new Promise(requestAnimationFrame)
        const aviso = opacidad(document.querySelector('main h2')?.parentElement)
        const tarjetas = [...document.querySelectorAll('article')].map((el) => opacidad(el.closest('li')))
        vistos.push({ aviso, tarjeta: Math.max(0, ...tarjetas) })
        if (fin === Infinity && document.querySelector('main h2')) fin = performance.now() + 700
      }
      return vistos
    })
    await buscador(page).fill('zzz')
    const vistos = await fotogramas
    expect(vistos.filter(({ aviso, tarjeta }) => aviso > 0.1 && tarjeta > 0.1)).toEqual([])
    expect(vistos.at(-1)).toEqual({ aviso: 1, tarjeta: 0 })
  })
}

test('si la página llega vacía, el aviso se ve desde el primer momento', async ({ page }) => {
  await page.goto('/catalogo?buscar=zapatillas')
  const aviso = page.getByRole('heading', { level: 2 }).locator('..')
  await expect(aviso).toBeVisible()
  expect(await aviso.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
})

test('escribir seguido no pierde letras y el campo se puede borrar', async ({ page }) => {
  await page.goto('/catalogo')
  await buscador(page).pressSequentially('barra olimpica de 15', { delay: 45 })
  await expect(nombres(page)).toHaveText(['Barra olímpica de 15 kg'])
  await expect(buscador(page)).toHaveValue('barra olimpica de 15')
  await page.getByRole('button', { name: 'Borrar la búsqueda' }).click()
  await expect(buscador(page)).toBeFocused()
  await expect(page).toHaveURL('/catalogo')
})

test('la tarjeta enseña una variante dentro del precio pedido', async ({ page }) => {
  await page.goto('/catalogo?categoria=discos&marca=tarugo')
  const disco = zona(page).getByRole('article').filter({ hasText: 'Disco olímpico de goma' })
  await expect(disco).toContainText('$34.00')
  await disco.getByRole('combobox').selectOption('25 kg')
  await expect(disco).toContainText('$109.00')

  await abrirFiltros(page)
  const minimo = page.getByRole('slider', { name: 'Precio mínimo' })
  await minimo.fill('80')
  await expect(page).toHaveURL(/desde=80/)
  await expect(disco).toContainText('$89.00')
  await expect(disco.getByRole('combobox')).toHaveValue('20kg')
})

test('el precio se elige con las flechas y un cierre no pasa por encima del otro', async ({ page }) => {
  await page.goto('/catalogo?desde=50&hasta=60')
  await abrirFiltros(page)
  const minimo = page.getByRole('slider', { name: 'Precio mínimo' })
  await minimo.focus()
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
  await expect(minimo).toHaveValue('60')
  await expect(page).toHaveURL('/catalogo?desde=60&hasta=60')
})

test('el número de resultados está en una región que se anuncia', async ({ page }) => {
  await page.goto('/catalogo')
  const region = await cuenta(page).elementHandle()
  await page.getByRole('combobox', { name: 'Ordenar' }).focus()
  await buscador(page).fill('banco')
  await expect(cuenta(page)).toHaveText('4 de 24 productos')
  // Tiene que ser el mismo elemento: uno recién puesto no se anuncia.
  expect(await cuenta(page).evaluate((el, antes) => el === antes, region)).toBe(true)
})

test('con la lista a medias, filtrar enseña los resultados desde el principio', async ({ page }) => {
  await page.goto('/catalogo?disponibles=si')
  await page.evaluate(() => scrollTo(0, 2500))
  const { width } = page.viewportSize()!
  test.skip(width < 1000, 'En móvil los filtros se quedan arriba.')
  await page.getByRole('checkbox', { name: 'Accesorios' }).check()
  await expect(cuenta(page)).toBeInViewport({ ratio: 1 })
  await expect(nombres(page)).toHaveCount(4)
})

test('en móvil los filtros empujan la lista, no la tapan, y se dejan pulsar con el dedo', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 1000, 'En escritorio van al lado.')
  await page.goto('/catalogo')
  const abrir = page.getByRole('button', { name: /^Filtros/ })
  const bancos = page.getByRole('checkbox', { name: 'Bancos' })
  await expect(bancos).toBeHidden()
  await abrir.tap()
  await expect(abrir).toHaveAttribute('aria-expanded', 'true')

  const panel = page.getByRole('region', { name: 'Filtros' })
  await expect
    .poll(async () => {
      const [filtros, lista] = [await panel.boundingBox(), await zona(page).boundingBox()]
      return filtros!.height > 300 && filtros!.y + filtros!.height <= lista!.y + 1
    })
    .toBe(true)
  await sinDesplazamientoHorizontal(page)
  const alturas = await panel.locator('label').evaluateAll((filas) => filas.map((fila) => fila.getBoundingClientRect().height))
  expect(alturas.length).toBe(10)
  expect(Math.min(...alturas)).toBeGreaterThanOrEqual(44)

  await bancos.tap()
  await page.getByRole('button', { name: 'Ver 4 productos' }).tap()
  await expect(bancos).toBeHidden()
  await expect(cuenta(page)).toBeFocused()
  await expect(nombres(page).first()).toBeInViewport()
})

/**
 * Durante 700 ms, fotograma a fotograma: lo más que se separa la marca amarilla de la fila de la cabecera
 * y por cuántos sitios pasa a lo ancho.
 */
const seguirLaMarca = (page: Page) =>
  page.evaluate(async () => {
    let desvio = 0
    const sitios = new Set<number>()
    const fin = performance.now() + 700
    while (performance.now() < fin) {
      await new Promise(requestAnimationFrame)
      const enlace = document.querySelector('header a[aria-current="page"]')
      const marca = enlace?.querySelector('[class*="marca"]')
      if (!enlace || !marca) continue
      const { x, y } = marca.getBoundingClientRect()
      sitios.add(Math.round(x))
      desvio = Math.max(desvio, Math.abs(y - enlace.getBoundingClientRect().y))
    }
    return { desvio: Math.round(desvio), sitios: sitios.size }
  })

test('la marca de la cabecera se desliza entre enlaces y no se sale al moverse la página', async ({ page }) => {
  await page.goto('/catalogo')
  await page.waitForTimeout(600) // Que termine la primera llegada.

  if (page.viewportSize()!.width < 1000) {
    await abrirFiltros(page)
    const ver = page.getByRole('button', { name: 'Ver 24 productos' })
    await page.waitForTimeout(600)
    await ver.scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(100)
    const alVer = seguirLaMarca(page)
    await ver.tap()
    expect((await alVer).desvio).toBeLessThanOrEqual(1)
  }

  for (const [destino, seDesliza] of [
    ['Catálogo', false],
    ['Deseos', true],
    ['Catálogo', true],
  ] as const) {
    await page.evaluate(() => scrollTo(0, 500))
    await page.waitForTimeout(100)
    const alNavegar = seguirLaMarca(page)
    await enCabecera(page, destino).click()
    const { desvio, sitios } = await alNavegar
    expect(desvio, `al pulsar ${destino}`).toBeLessThanOrEqual(1)
    if (seDesliza) expect(sitios, `al pulsar ${destino}`).toBeGreaterThan(3)
    else expect(sitios).toBe(1)
  }

  // La portada no tiene marca: al salir de ella aparece en su enlace, sin venir de ninguno.
  await page.getByRole('link', { name: 'Magnesia, ir a la portada' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Carga la barra' })).toBeVisible()
  const desdePortada = seguirLaMarca(page)
  await enCabecera(page, 'Deseos').click()
  expect(await desdePortada).toEqual({ desvio: 0, sitios: 1 })
})

test('con movimiento reducido la marca de la cabecera no se desliza', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/catalogo')
  await expect(nombres(page)).toHaveCount(productos.length)
  await enCabecera(page, 'Deseos').click({ trial: true })
  const seguida = seguirLaMarca(page)
  await enCabecera(page, 'Deseos').click()
  // Los dos enlaces, y nada entre medias.
  expect((await seguida).sitios).toBeLessThanOrEqual(2)
})

for (const ancho of [320, 375, 768, 1000, 1280]) {
  test(`cabe a ${ancho} px sin desplazamiento horizontal`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 })
    await page.goto(`${combinada}&buscar=${'supercalifragilistico'.repeat(3)}`)
    await expect(page.getByRole('heading', { level: 2 })).toBeVisible()
    await sinDesplazamientoHorizontal(page)
    await page.goto(combinada)
    await expect(nombres(page)).toHaveCount(3)
    await abrirFiltros(page)
    await sinDesplazamientoHorizontal(page)
  })
}

for (const [preferencia, seMueve] of [
  ['no-preference', true],
  ['reduce', false],
] as const) {
  test(`de una categoría al catálogo, con movimiento ${preferencia}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: preferencia })
    await page.goto('/catalogo?categoria=discos')
    await expect(page.getByRole('heading', { level: 1, name: 'Discos' })).toBeVisible()
    await page.waitForTimeout(600) // Que termine la primera llegada.
    // Altura del título nuevo en cada fotograma.
    const alturas = page.evaluate(async () => {
      const y: number[] = []
      while (y.length < 25) {
        await new Promise(requestAnimationFrame)
        const titulo = document.querySelector('h1')
        if (titulo?.textContent === 'Catálogo') y.push(Math.round(titulo.getBoundingClientRect().y))
      }
      return y
    })
    await enCabecera(page, 'Catálogo').click()
    const vistas = await alturas
    if (seMueve) expect(vistas[0]! - vistas.at(-1)!).toBeGreaterThan(5)
    else expect(new Set(vistas).size).toBe(1)
    // El enlace pulsado sigue ahí, así que conserva el foco.
    await expect(enCabecera(page, 'Catálogo')).toBeFocused()
  })

  test(`al filtrar, lo que queda ${seMueve ? 'se desliza' : 'salta'} a su sitio con movimiento ${preferencia}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: preferencia })
    await page.goto('/catalogo?buscar=disco')
    await page.waitForTimeout(600)
    const alturas = page.evaluate(async () => {
      const y: number[] = []
      const tarjeta = [...document.querySelectorAll('article')].find((el) => el.textContent.includes('Disco técnico'))!
      const inicio = performance.now()
      while (performance.now() - inicio < 1200) {
        await new Promise(requestAnimationFrame)
        const { x, y: alto } = tarjeta.getBoundingClientRect()
        y.push(Math.round(x + alto))
      }
      return y
    })
    await buscador(page).fill('disco tecnico')
    const distintas = new Set(await alturas).size
    if (seMueve) expect(distintas).toBeGreaterThan(3)
    else expect(distintas).toBe(2)
  })
}
