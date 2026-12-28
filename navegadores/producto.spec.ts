import { expect, type Page } from '@playwright/test'
import { articuloDe, productos, productosDe, varianteInicial } from '../src/productos'
import { formatearPeso, formatearPrecio } from '../src/tienda/formato'
import { comprobarRuta, enCabecera, sinDesplazamientoHorizontal, test } from './comun'

/** Los datos y la compra del producto, sin las tarjetas de los demás. */
const ficha = (page: Page) => page.getByRole('main').locator('div', { has: page.getByRole('heading', { level: 1 }) }).last().locator('..')
const boton = (page: Page) => ficha(page).getByRole('button', { name: /^(Añadir al carrito|Agotado)/ })
const cantidad = (page: Page) => page.getByRole('spinbutton', { name: 'Cantidad' })
const mas = (page: Page) => page.getByRole('button', { name: 'Poner una más' })
const menos = (page: Page) => page.getByRole('button', { name: 'Quitar una' })
const variante = (page: Page, nombre: string) => page.getByRole('radio', { name: nombre, exact: true })

/** El radio está oculto a la vista: una persona pulsa su etiqueta. */
const pulsarVariante = (page: Page, nombre: string) =>
  ficha(page).locator('label').filter({ hasText: nombre }).click()

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/producto/barra-z', 'Barra Z')
})

test('un producto que no existe muestra «no encontrado»', async ({ page }) => {
  await page.goto('/producto/no-existe')
  await expect(page.getByRole('heading', { level: 1, name: 'Aquí no hay nada' })).toBeVisible()
  await expect(page).toHaveURL('/producto/no-existe')
})

for (const producto of productos) {
  test(`${producto.id} enseña todos sus datos y cabe`, async ({ page }) => {
    await page.goto(`/producto/${producto.id}`)
    const { precio, pesoKg, medidas, existencias } = articuloDe(producto, varianteInicial(producto))!
    await expect(page).toHaveTitle(`${producto.nombre} | Magnesia`)
    const titulo = page.getByRole('heading', { level: 1, name: producto.nombre, exact: true })
    await expect(titulo).toBeVisible()
    await expect(page.getByRole('img', { name: producto.nombre, exact: true })).toBeVisible()
    for (const texto of [producto.marca, producto.descripcion, medidas, formatearPrecio(precio), formatearPeso(pesoKg)]) {
      await expect(ficha(page)).toContainText(texto)
    }
    await expect(ficha(page)).toContainText(existencias > 0 ? `Quedan ${existencias}` : 'Sin existencias')
    await expect(ficha(page).getByRole('radio')).toHaveCount(producto.variantes?.length ?? 0)

    const otros = productosDe(producto.categoria).filter(({ id }) => id !== producto.id)
    await expect(page.getByRole('article').getByRole('heading')).toHaveText(otros.map(({ nombre }) => nombre))

    for (const ancho of [320, 375, 768, 1280]) {
      await page.setViewportSize({ width: ancho, height: 800 })
      await sinDesplazamientoHorizontal(page)
      const sobra = await titulo.evaluate((el) => el.scrollWidth - el.clientWidth)
      expect(sobra, `a ${ancho} px el nombre no cabe`).toBeLessThanOrEqual(0)
    }
  })
}

test('elegir variante cambia precio, peso y existencias, y queda en la dirección', async ({ page }) => {
  await page.goto('/catalogo?categoria=discos')
  await page.getByRole('link', { name: 'Disco olímpico de goma' }).click()
  await expect(variante(page, '5 kg')).toBeChecked()
  await pulsarVariante(page, '25 kg')
  await expect(page).toHaveURL('/producto/disco-olimpico-goma?variante=25kg')

  const comprobar = async () => {
    await expect(variante(page, '25 kg')).toBeChecked()
    await expect(ficha(page)).toContainText('$109.00')
    await expect(ficha(page).getByRole('definition').first()).toHaveText('25 kg')
    await expect(ficha(page)).toContainText('Quedan 4')
  }
  await comprobar()
  await page.reload()
  await comprobar()

  await pulsarVariante(page, '10 kg')
  await expect(ficha(page)).toContainText('$49.00')
  // Probar variantes no llena el historial.
  await page.goBack()
  await expect(page).toHaveURL('/catalogo?categoria=discos')
})

test('una variante inventada en la dirección se ignora', async ({ page }) => {
  await page.goto('/producto/disco-olimpico-goma?variante=99kg')
  await expect(variante(page, '5 kg')).toBeChecked()
  await expect(ficha(page)).toContainText('$34.00')
})

test('la tarjeta abre la ficha con la variante elegida en ella', async ({ page }) => {
  await page.goto('/catalogo?categoria=mancuernas')
  const tarjeta = page.getByRole('article').filter({ hasText: 'Mancuerna hexagonal' })
  await tarjeta.getByRole('combobox').selectOption('15 kg')
  await tarjeta.getByRole('link', { name: 'Mancuerna hexagonal' }).click()
  await expect(page).toHaveURL('/producto/mancuerna-hexagonal?variante=15kg')
  await expect(variante(page, '15 kg')).toBeChecked()
})

test('añadir confirma, suma al carrito y no saca de la página', async ({ page }) => {
  await page.goto('/producto/banco-plano')
  await mas(page).click()
  await mas(page).click()
  await expect(cantidad(page)).toHaveValue('3')
  await boton(page).click()
  await expect(boton(page).getByText('Añadido')).toHaveCSS('opacity', '1')
  await expect(ficha(page)).toContainText('Llevas 3 de 8')
  await expect(enCabecera(page, 'Carrito 3 unidades')).toBeInViewport()
  await expect(cantidad(page)).toHaveValue('1')
  await expect(page).toHaveURL('/producto/banco-plano')
  await page.getByRole('link', { name: 'Ver el carrito' }).click()
  await expect(page).toHaveURL('/carrito')
})

test('no deja elegir más de lo que hay, contando el carrito, y dice por qué', async ({ page }) => {
  await page.goto('/producto/banco-plano')
  await cantidad(page).fill('99')
  await expect(cantidad(page)).toHaveValue('8')
  await expect(page.getByText('Solo hay 8.', { exact: true })).toBeVisible()

  await cantidad(page).fill('5')
  await expect(page.getByText('Solo hay 8.', { exact: true })).toBeHidden()
  await boton(page).click()
  await expect(ficha(page)).toContainText('Llevas 5 de 8')
  await mas(page).click()
  await mas(page).click()
  await expect(cantidad(page)).toHaveValue('3')
  // En el tope el botón se puede pulsar: responde con el motivo. Playwright esperaría a que se active.
  await expect(mas(page)).toHaveAttribute('aria-disabled', 'true')
  await mas(page).click({ force: true })
  await expect(cantidad(page)).toHaveValue('3')
  await expect(page.getByText('Solo hay 8 y ya llevas 5.')).toBeVisible()

  await boton(page).click()
  await expect(ficha(page)).toContainText('Ya llevas las 8 que hay')
  await expect(page.getByText('Ya las llevas todas.')).toBeHidden()
  await mas(page).click({ force: true })
  await expect(page.getByText('Ya las llevas todas.')).toBeVisible()
  await expect(enCabecera(page, 'Carrito 8 unidades')).toBeVisible()
})

test('la cantidad vacía o a cero vuelve a uno', async ({ page }) => {
  await page.goto('/producto/banco-plano')
  await cantidad(page).fill('')
  await cantidad(page).blur()
  await expect(cantidad(page)).toHaveValue('1')
  await menos(page).click({ force: true })
  await expect(cantidad(page)).toHaveValue('1')
  await expect(page.getByText('Lo mínimo es 1.')).toBeVisible()
})

test('la cantidad se ajusta a las existencias de cada variante', async ({ page }) => {
  await page.goto('/producto/pesa-rusa-hierro?variante=16kg')
  await cantidad(page).fill('6')
  await pulsarVariante(page, '24 kg')
  await expect(cantidad(page)).toHaveValue('2')
  await expect(page.getByText('Solo hay 2.', { exact: true })).toBeVisible()
  await pulsarVariante(page, '16 kg')
  await expect(cantidad(page)).toHaveValue('6')
})

test('si el carrito crece en otra pestaña, el tope baja', async ({ page, context }) => {
  await page.goto('/producto/banco-plano')
  const otra = await context.newPage()
  await otra.goto('/')
  await otra.evaluate(() => localStorage.setItem('magnesia:carrito', '[{"id":"banco-plano","cantidad":7}]'))
  await expect(ficha(page)).toContainText('Llevas 7 de 8')
  await expect(mas(page)).toHaveAttribute('aria-disabled', 'true')
})

for (const [caso, direccion] of [
  ['un producto agotado', '/producto/barra-hexagonal'],
  ['una variante agotada', '/producto/disco-olimpico-goma?variante=15kg'],
] as const) {
  test(`${caso} se guarda pero no se compra`, async ({ page }) => {
    await page.goto(direccion)
    await expect(cantidad(page)).toHaveCount(0)
    await expect(boton(page)).toHaveAttribute('aria-disabled', 'true')
    await boton(page).click({ force: true })
    await expect(ficha(page)).toContainText('No queda ninguna unidad')
    await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()

    await ficha(page).getByRole('button', { name: /^Guardar/ }).click()
    await expect(ficha(page).getByRole('button', { name: /^Guardado/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(enCabecera(page, 'Deseos 1 producto')).toBeVisible()
  })
}

test('de una ficha a otra se empieza de nuevo y arriba', async ({ page }) => {
  await page.goto('/producto/banco-plano')
  await mas(page).click()
  await page.getByRole('link', { name: 'Banco plegable' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Banco plegable' })).toBeInViewport()
  await expect(page).toHaveTitle('Banco plegable | Magnesia')
  await expect(cantidad(page)).toHaveValue('1')
})

test('se elige y se compra solo con el teclado, y el foco se ve', async ({ page }) => {
  await page.goto('/producto/disco-olimpico-goma')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const foco = page.locator(':focus')
  for (let i = 0; i < 12 && !(await variante(page, '5 kg').evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab')
  }
  await expect(variante(page, '5 kg')).toBeFocused()
  // Quien se ve es la etiqueta: el contorno va en ella.
  expect(await foco.evaluate((el) => getComputedStyle(el.closest('label')!).outlineStyle)).toBe('solid')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/variante=10kg$/)
  await expect(variante(page, '10 kg')).toBeFocused()

  for (const siguiente of [menos(page), cantidad(page), mas(page), boton(page)]) {
    await page.keyboard.press('Tab')
    await expect(siguiente).toBeFocused()
    await expect(siguiente).toBeInViewport()
    expect(await foco.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid')
    if ((await foco.getAttribute('role')) === 'spinbutton') await page.keyboard.press('ArrowUp')
  }
  await page.keyboard.press('Enter')
  await expect(enCabecera(page, 'Carrito 2 unidades')).toBeVisible()
  await expect(boton(page)).toBeFocused()
})

test('nada se mueve de sitio al elegir variante, avisar o añadir', async ({ page }) => {
  await page.goto('/producto/disco-olimpico-goma')
  const guardar = ficha(page).getByRole('button', { name: /^Guardar/ })
  await page.waitForTimeout(500) // Que termine la llegada.
  const altura = () => guardar.evaluate((el) => Math.round(el.getBoundingClientRect().y + scrollY))
  const antes = await altura()
  await pulsarVariante(page, '15 kg')
  expect(await altura()).toBe(antes)
  await pulsarVariante(page, '25 kg')
  await cantidad(page).fill('9')
  await expect(page.getByText('Solo hay 4.', { exact: true })).toBeVisible()
  expect(await altura()).toBe(antes)
  await boton(page).click()
  await expect(page.getByRole('link', { name: 'Ver el carrito' })).toBeVisible()
  expect(await altura()).toBe(antes)
})
