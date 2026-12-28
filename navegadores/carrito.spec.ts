import { expect, type Page } from '@playwright/test'
import { productos } from '../src/productos'
import { comprobarRuta, enCabecera, sinDesplazamientoHorizontal, test } from './comun'

type Guardada = { id: string; variante?: string; cantidad: number }

const DISCO_20 = 'Disco olímpico de goma, 20 kg'
const DISCO_25 = 'Disco olímpico de goma, 25 kg'
/** 2 × $89 + 3 × $109 + 1 × $79 = $584 */
const TRES: Guardada[] = [
  { id: 'disco-olimpico-goma', variante: '20kg', cantidad: 2 },
  { id: 'disco-olimpico-goma', variante: '25kg', cantidad: 3 },
  { id: 'barra-z', cantidad: 1 },
]

/** Entra en la página con eso guardado. Al recargar se conserva lo que haya. */
async function abrirCon(page: Page, lineas: Guardada[]) {
  await page.addInitScript((texto) => {
    if (localStorage.getItem('magnesia:carrito') === null) localStorage.setItem('magnesia:carrito', texto)
  }, JSON.stringify(lineas))
  await page.goto('/carrito')
  await expect(page.getByRole('heading', { level: 1, name: 'Carrito' })).toBeVisible()
}

const fila = (page: Page, nombre: string) => page.getByRole('article', { name: nombre, exact: true })
const cantidad = (page: Page, nombre: string) => fila(page, nombre).getByRole('spinbutton')
const mas = (page: Page, nombre: string) => fila(page, nombre).getByRole('button', { name: /^Poner una más/ })
const menos = (page: Page, nombre: string) => fila(page, nombre).getByRole('button', { name: /^Quitar una/ })
const quitar = (page: Page, nombre: string) =>
  page.getByRole('button', { name: `Quitar del carrito: ${nombre}`, exact: true })
const deshacer = (page: Page, nombre: string) => page.getByRole('button', { name: `Deshacer: ${nombre}`, exact: true })
const resumen = (page: Page) => page.getByRole('region', { name: 'Total' })
const irACompra = (page: Page) => page.getByRole('link', { name: 'Ir a la compra' })
const guardado = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('magnesia:carrito') ?? 'null') as Guardada[] | null)
const nombres = (page: Page) =>
  page.getByRole('article').evaluateAll((filas) => filas.map((el) => el.getAttribute('aria-label')))

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/carrito', 'Carrito')
})

test('enseña cada variante con su precio, cantidad y subtotal, y el total', async ({ page }) => {
  await abrirCon(page, TRES)
  await expect(fila(page, DISCO_20)).toContainText('Peso: 20 kg')
  await expect(fila(page, DISCO_20)).toContainText('$89.00 por unidad')
  await expect(cantidad(page, DISCO_20)).toHaveValue('2')
  await expect(fila(page, DISCO_20)).toContainText('Subtotal $178.00')
  await expect(fila(page, DISCO_25)).toContainText('$109.00 por unidad')
  await expect(fila(page, DISCO_25)).toContainText('Subtotal $327.00')
  await expect(fila(page, 'Barra Z')).toContainText('Subtotal $79.00')
  await expect(resumen(page)).toContainText('$584.00')
  await expect(resumen(page)).toContainText('6 unidades')
  await expect(resumen(page)).toContainText('El envío no está sumado: se calcula en la compra.')

  await fila(page, DISCO_25).getByRole('link', { name: 'Disco olímpico de goma' }).click()
  await expect(page).toHaveURL('/producto/disco-olimpico-goma?variante=25kg')
})

test('la cabecera lleva los mismos colores que la barra, y al quitar sale el disco que toca', async ({ page }) => {
  const ROJO = 'rgb(207, 46, 43)'
  const AZUL = 'rgb(28, 82, 176)'
  const GRIS = 'rgb(216, 225, 224)'
  await abrirCon(page, [
    { id: 'banco-plano', cantidad: 1 },
    { id: 'disco-olimpico-goma', variante: '20kg', cantidad: 2 },
    { id: 'barra-z', cantidad: 1 },
  ])
  const cabecera = () =>
    enCabecera(page, /Carrito/)
      .locator('rect[fill^="var(--cat-"]')
      .evaluateAll((discos) => discos.map((el) => getComputedStyle(el).fill))
  const barra = () =>
    page
      .getByRole('main')
      .locator('span[style*="--cat-"]')
      .evaluateAll((discos) => discos.map((el) => getComputedStyle(el).backgroundColor))
  const ambas = async (colores: string[]) => {
    await expect.poll(cabecera).toEqual(colores)
    await expect.poll(barra).toEqual(colores)
  }
  await ambas([GRIS, ROJO, ROJO, AZUL])
  await quitar(page, 'Banco plano').click()
  await ambas([ROJO, ROJO, AZUL])
  await deshacer(page, 'Banco plano').click()
  await ambas([GRIS, ROJO, ROJO, AZUL])
})

test('cambiar una variante recalcula la suya y el total, y se conserva', async ({ page }) => {
  await abrirCon(page, TRES)
  await mas(page, DISCO_20).click()
  await menos(page, DISCO_25).click()
  await cantidad(page, 'Barra Z').fill('4')
  const comprobar = async () => {
    await expect(fila(page, DISCO_20)).toContainText('Subtotal $267.00')
    await expect(fila(page, DISCO_25)).toContainText('Subtotal $218.00')
    await expect(fila(page, 'Barra Z')).toContainText('Subtotal $316.00')
    await expect(resumen(page)).toContainText('$801.00')
    await expect(enCabecera(page, 'Carrito 9 unidades')).toBeVisible()
  }
  await comprobar()
  await page.reload()
  await comprobar()
  await irACompra(page).click()
  await expect(page).toHaveURL('/compra')
})

test('no deja pasar de las existencias de cada variante y dice por qué', async ({ page }) => {
  await abrirCon(page, TRES)
  await mas(page, DISCO_25).click()
  await expect(cantidad(page, DISCO_25)).toHaveValue('4')
  await expect(mas(page, DISCO_25)).toHaveAttribute('aria-disabled', 'true')
  // En el tope el botón se puede pulsar: responde con el motivo. Playwright esperaría a que se active.
  await mas(page, DISCO_25).click({ force: true })
  await expect(cantidad(page, DISCO_25)).toHaveValue('4')
  await expect(fila(page, DISCO_25).getByRole('status')).toHaveText('Solo hay 4.')
  await expect(fila(page, DISCO_25)).toContainText('Subtotal $436.00')

  await cantidad(page, DISCO_20).fill('99')
  await expect(cantidad(page, DISCO_20)).toHaveValue('10')
  await expect(fila(page, DISCO_20).getByRole('status')).toHaveText('Solo hay 10.')
  expect((await guardado(page))!.map((linea) => linea.cantidad)).toEqual([10, 4, 1])

  await menos(page, DISCO_20).click()
  await expect(fila(page, DISCO_20).getByText('Solo hay 10.')).toBeHidden()
})

test('la cantidad vacía vuelve a la que había y a cero no baja', async ({ page }) => {
  await abrirCon(page, TRES)
  await cantidad(page, DISCO_25).fill('')
  await expect(resumen(page)).toContainText('$584.00')
  await cantidad(page, DISCO_25).blur()
  await expect(cantidad(page, DISCO_25)).toHaveValue('3')
  await menos(page, 'Barra Z').click({ force: true })
  await expect(cantidad(page, 'Barra Z')).toHaveValue('1')
  await expect(fila(page, 'Barra Z').getByRole('status')).toHaveText('Lo mínimo es 1.')
})

test('quitar se deshace: vuelve con su cantidad y a su sitio', async ({ page }) => {
  await abrirCon(page, TRES)
  await quitar(page, DISCO_25).click()
  await expect(fila(page, DISCO_25)).toHaveCount(0)
  await expect(page.getByText(`Has quitado ${DISCO_25} (3 unidades).`)).toBeVisible()
  await expect(resumen(page)).toContainText('$257.00')
  expect(await guardado(page)).toHaveLength(2)

  await deshacer(page, DISCO_25).click()
  await expect(cantidad(page, DISCO_25)).toHaveValue('3')
  await expect(deshacer(page, DISCO_25)).toHaveCount(0)
  await expect(resumen(page)).toContainText('$584.00')
  expect(await nombres(page)).toEqual([DISCO_20, DISCO_25, 'Barra Z'])
  expect(await guardado(page)).toEqual(TRES)
})

test('varias quitadas se deshacen en cualquier orden', async ({ page }) => {
  await abrirCon(page, TRES)
  for (const nombre of [DISCO_25, DISCO_20, 'Barra Z']) await quitar(page, nombre).click()
  await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
  for (const nombre of [DISCO_25, 'Barra Z', DISCO_20]) await deshacer(page, nombre).click()
  await expect(page.getByRole('article')).toHaveCount(3)
  expect(await nombres(page)).toEqual([DISCO_20, DISCO_25, 'Barra Z'])
  expect(await guardado(page)).toEqual(TRES)
})

test('con el teclado, el foco pasa de «Quitar» a «Deshacer» y vuelve', async ({ page }) => {
  await abrirCon(page, TRES)
  for (const nombre of [DISCO_25, 'Barra Z', DISCO_20]) {
    await quitar(page, nombre).focus()
    await page.keyboard.press('Enter')
    await expect(deshacer(page, nombre)).toBeFocused()
    await expect(deshacer(page, nombre)).toBeInViewport()
  }
  await page.keyboard.press('Enter')
  await expect(quitar(page, DISCO_20)).toBeFocused()
  // Deprisa, sin esperar a que termine ninguna animación.
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(deshacer(page, DISCO_20)).toBeFocused()
  await expect(quitar(page, DISCO_20)).toHaveCount(0)
})

test('mantener Intro no deshace lo que acaba de quitar', async ({ page }) => {
  await abrirCon(page, TRES)
  await quitar(page, DISCO_20).focus()
  await page.keyboard.down('Enter')
  await expect(deshacer(page, DISCO_20)).toBeFocused()
  await page.keyboard.down('Enter') // Otra vez sin soltar: es la repetición del teclado.
  await page.keyboard.up('Enter')
  await expect(deshacer(page, DISCO_20)).toBeFocused()
  expect(await guardado(page)).toHaveLength(2)
})

test('vacío lo dice, lleva al catálogo y no deja ir a la compra', async ({ page }) => {
  await abrirCon(page, [])
  await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
  await expect(irACompra(page)).toHaveCount(0)
  await page.getByRole('link', { name: 'Ver el catálogo' }).click()
  await expect(page).toHaveURL('/catalogo')
})

test('al quitar lo último queda vacío y todavía se puede deshacer', async ({ page }) => {
  await abrirCon(page, [{ id: 'barra-z', cantidad: 2 }])
  await quitar(page, 'Barra Z').click()
  await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
  await expect(irACompra(page)).toHaveCount(0)
  await expect(deshacer(page, 'Barra Z')).toBeFocused()
  await deshacer(page, 'Barra Z').click()
  await expect(cantidad(page, 'Barra Z')).toHaveValue('2')
  await expect(irACompra(page)).toBeVisible()
})

test('lo que cambia en una pestaña aparece en la otra', async ({ page, context }) => {
  await abrirCon(page, TRES)
  const otra = await context.newPage()
  await otra.goto('/carrito')

  await mas(otra, DISCO_20).click()
  await expect(cantidad(page, DISCO_20)).toHaveValue('3')
  await expect(resumen(page)).toContainText('$673.00')

  await quitar(page, DISCO_20).focus()
  await quitar(otra, DISCO_20).click()
  await expect(fila(page, DISCO_20)).toHaveCount(0)
  // El deshacer es de quien lo quitó. Aquí el foco sigue en la página, desde el título.
  await expect(deshacer(page, DISCO_20)).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()

  await deshacer(otra, DISCO_20).click()
  await expect(cantidad(page, DISCO_20)).toHaveValue('3')
  await expect.poll(() => nombres(page)).toEqual([DISCO_20, DISCO_25, 'Barra Z'])
})

test('si el clic no enfoca el botón, como en Safari, cambiar la cantidad no mueve el foco', async ({ page, context }) => {
  await abrirCon(page, TRES)
  // Sin la acción de `mousedown`, el navegador no enfoca lo que se pulsa.
  await page.evaluate(() => addEventListener('mousedown', (e) => e.preventDefault(), true))
  const enfocado = () => page.evaluate(() => document.activeElement?.tagName)
  await mas(page, 'Barra Z').click()
  await expect(resumen(page)).toContainText('$663.00')
  expect(await enfocado()).toBe('BODY')
  await menos(page, 'Barra Z').click()
  await expect(resumen(page)).toContainText('$584.00')
  expect(await enfocado()).toBe('BODY')

  // Tampoco si otra pestaña quita una línea que no tenía el foco.
  const otra = await context.newPage()
  await otra.goto('/carrito')
  await quitar(otra, DISCO_20).click()
  await expect(page.getByRole('article')).toHaveCount(2)
  expect(await enfocado()).toBe('BODY')

  await quitar(page, 'Barra Z').click()
  await expect(deshacer(page, 'Barra Z')).toBeFocused()
})

test('si lo quitado vuelve desde otra pestaña, no se duplica ni se puede deshacer', async ({ page, context }) => {
  await abrirCon(page, [{ id: 'barra-z', cantidad: 2 }])
  await quitar(page, 'Barra Z').click()
  await expect(deshacer(page, 'Barra Z')).toBeFocused()
  const otra = await context.newPage()
  await otra.goto('/producto/barra-z')
  await otra.getByRole('button', { name: 'Añadir al carrito: Barra Z' }).click()
  await expect(cantidad(page, 'Barra Z')).toHaveValue('1')
  await expect(deshacer(page, 'Barra Z')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('cabe con todo el catálogo dentro, a cualquier ancho', async ({ page }) => {
  await abrirCon(
    page,
    productos.flatMap(({ id, existencias, variantes }) =>
      (variantes?.map((v) => ({ id, variante: v.id, cantidad: v.existencias })) ?? [{ id, cantidad: existencias }]).filter(
        (linea) => linea.cantidad > 0,
      ),
    ),
  )
  for (const ancho of [320, 375, 768, 1080, 1280]) {
    await page.setViewportSize({ width: ancho, height: 800 })
    await sinDesplazamientoHorizontal(page)
    // Nada se sale de su fila ni pisa a lo de al lado.
    const fallos = await page.getByRole('article').evaluateAll((filas) =>
      filas.flatMap((el) => {
        const caja = el.getBoundingClientRect()
        const piezas = [...el.querySelectorAll('h2, [class*=controles] > *')].map((p) => p.getBoundingClientRect())
        const fuera = piezas.some((p) => p.right > caja.right + 0.5 || p.left < caja.left - 0.5)
        const cruza = (a: DOMRect, b: DOMRect) =>
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5
        const pisa = piezas.some((a, i) => piezas.slice(i + 1).some((b) => cruza(a, b)))
        return fuera || pisa ? [el.getAttribute('aria-label')] : []
      }),
    )
    expect(fallos, `a ${ancho} px`).toEqual([])
  }
})

test('nada se mueve de sitio al avisar del tope', async ({ page }) => {
  await abrirCon(page, TRES)
  await page.waitForTimeout(500) // Que termine la llegada.
  const altura = () => fila(page, 'Barra Z').evaluate((el) => Math.round(el.getBoundingClientRect().y + scrollY))
  const antes = await altura()
  await cantidad(page, DISCO_25).fill('9')
  await expect(fila(page, DISCO_25).getByRole('status')).toHaveText('Solo hay 4.')
  expect(await altura()).toBe(antes)
})

test('con movimiento reducido quitar y deshacer funcionan igual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await abrirCon(page, TRES)
  await quitar(page, DISCO_20).click()
  await expect(deshacer(page, DISCO_20)).toBeFocused()
  await deshacer(page, DISCO_20).click()
  await expect(quitar(page, DISCO_20)).toBeFocused()
  expect(await guardado(page)).toEqual(TRES)
})
