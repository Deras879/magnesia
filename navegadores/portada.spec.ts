import { expect, type Page } from '@playwright/test'
import { enCabecera, sinDesplazamientoHorizontal, test } from './comun'

const tarjeta = (page: Page, nombre: string) =>
  page.getByRole('article').filter({ has: page.getByRole('heading', { name: nombre }) })

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

for (const ancho of [320, 375, 768, 1280]) {
  test(`cabe a ${ancho} px sin desplazamiento horizontal`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 })
    await expect(page.getByRole('heading', { level: 1, name: 'Carga la barra' })).toBeVisible()
    await sinDesplazamientoHorizontal(page)
  })
}

test('las cuatro piezas para empezar llenan sus filas a cualquier ancho', async ({ page }) => {
  const piezas = page.getByRole('region', { name: 'Cuatro piezas para empezar' }).getByRole('listitem')
  for (const [ancho, porFila] of [
    [375, 1],
    [600, 2],
    [768, 2],
    [900, 2],
    [1023, 2],
    [1024, 4],
    [1180, 4],
    [1280, 4],
  ] as const) {
    await page.setViewportSize({ width: ancho, height: 800 })
    const alturas = await piezas.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)))
    expect(alturas).toHaveLength(4)
    expect(alturas.filter((y) => y === alturas[0]), `por fila a ${ancho} px`).toHaveLength(porFila)
    await sinDesplazamientoHorizontal(page)
  }
})

test('lleva al catálogo y a cada categoría', async ({ page }) => {
  const discos = page.getByRole('navigation', { name: 'Categorías' }).getByRole('link')
  await expect(discos).toHaveText(['Discos', 'Barras', 'Mancuernas', 'Pesas rusas', 'Bancos', 'Accesorios'])
  await discos.filter({ hasText: 'Mancuernas' }).click()
  await expect(page).toHaveURL('/catalogo?categoria=mancuernas')
  await page.goBack()
  await page.getByRole('main').getByRole('link', { name: 'Ver el catálogo' }).click()
  await expect(page).toHaveURL('/catalogo')
})

test('la tarjeta lleva a la ficha', async ({ page }) => {
  await page.getByRole('link', { name: 'Banco plano' }).click()
  await expect(page).toHaveURL('/producto/banco-plano')
})

test('añadir y guardar cambian los contadores y sobreviven a recargar', async ({ page }) => {
  const barra = tarjeta(page, 'Barra olímpica de 20 kg')
  const anadir = barra.getByRole('button', { name: /Añadir al carrito/ })
  await anadir.click()
  await anadir.click()
  await expect(barra.getByRole('status')).toHaveText('Llevas 2 de 6')
  await barra.getByRole('button', { name: /^Guardar/ }).click()
  await expect(barra.getByRole('button', { name: /^Guardado/ })).toHaveAttribute('aria-pressed', 'true')

  await page.reload()
  await expect(enCabecera(page, 'Carrito 2 unidades')).toBeVisible()
  await expect(enCabecera(page, 'Deseos 1 producto')).toBeVisible()

  await barra.getByRole('button', { name: /^Guardado/ }).click()
  await expect(enCabecera(page, 'Deseos 0 productos')).toBeVisible()
})

test('no deja pasar de las existencias de una variante', async ({ page }) => {
  const mancuerna = tarjeta(page, 'Mancuerna hexagonal')
  await mancuerna.getByRole('combobox').selectOption('20 kg')
  await expect(mancuerna).toContainText('$64.00')
  const anadir = mancuerna.getByRole('button', { name: /Añadir al carrito/ })
  for (let i = 0; i < 5; i++) await anadir.click()
  await expect(mancuerna.getByRole('status')).toHaveText('Ya llevas las 3 que hay')
  await expect(enCabecera(page, 'Carrito 3 unidades')).toBeVisible()
})

test('una variante agotada no se añade y lo explica', async ({ page }) => {
  const disco = tarjeta(page, 'Disco olímpico de goma')
  await disco.getByRole('combobox').selectOption('15 kg (agotado)')
  const agotado = disco.getByRole('button', { name: /^Agotado/ })
  await expect(agotado).toBeDisabled()
  // Playwright espera a que `aria-disabled` se quite; una persona sí puede pulsarlo.
  await agotado.click({ force: true })
  await expect(disco.getByRole('status')).toHaveText('No queda ninguna unidad')
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
})

test('se compra solo con el teclado y el foco siempre se ve', async ({ page }) => {
  const anadir = page.getByRole('button', { name: 'Añadir al carrito: Barra olímpica de 20 kg' })
  let llego = false
  for (let i = 0; i < 30 && !llego; i++) {
    await page.keyboard.press('Tab')
    const foco = page.locator(':focus')
    await expect(foco).toBeInViewport()
    expect(await foco.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid')
    llego = await anadir.evaluate((el) => el === document.activeElement)
  }
  expect(llego).toBe(true)
  await page.keyboard.press('Enter')
  await expect(enCabecera(page, 'Carrito 1 unidad')).toBeVisible()
})

for (const [preferencia, seMueve] of [
  ['reduce', false],
  ['no-preference', true],
] as const) {
  test(`con prefers-reduced-motion: ${preferencia}, los discos ${seMueve ? 'entran' : 'ya están en su sitio'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: preferencia })
    // Apunta dónde está el último disco en cada fotograma desde que existe.
    await page.addInitScript(() => {
      const posiciones: number[] = []
      Object.assign(window, { posiciones })
      const mirar = () => {
        const disco = document.querySelector('nav[aria-label="Categorías"] li:last-child')
        if (disco) posiciones.push(Math.round(disco.getBoundingClientRect().x))
        if (posiciones.length < 30) requestAnimationFrame(mirar)
      }
      requestAnimationFrame(mirar)
    })
    await page.reload()
    const posiciones = await page.waitForFunction(() => {
      const { posiciones } = window as unknown as { posiciones: number[] }
      return posiciones.length >= 30 && posiciones
    })
    const distintas = new Set((await posiciones.jsonValue()) as number[]).size
    if (seMueve) expect(distintas).toBeGreaterThan(3)
    else expect(distintas).toBe(1)
  })
}
