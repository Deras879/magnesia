import { expect, test } from '@playwright/test'
import { productos } from '../src/productos'
import { enCabecera, sinDesplazamientoHorizontal } from './comun'

test('la cabecera lleva a cada página y marca la actual', async ({ page }) => {
  await page.goto('/')
  for (const [nombre, direccion] of [
    [/Catálogo/, '/catalogo'],
    [/Deseos/, '/deseos'],
    [/Carrito/, '/carrito'],
  ] as const) {
    await enCabecera(page, nombre).click()
    await expect(page).toHaveURL(direccion)
    await expect(enCabecera(page, nombre)).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('main')).toBeFocused()
  }
})

test('el pie dice que es una demostración', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('contentinfo')).toContainText('Esta tienda es una demostración')
})

test('se puede saltar al contenido con el teclado', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.keyboard.press('Tab')
  const saltar = page.getByRole('link', { name: 'Saltar al contenido' })
  await expect(saltar).toBeFocused()
  await expect(saltar).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})

test('los datos guardados corruptos no rompen la tienda', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('magnesia:carrito', '{esto no es json')
    localStorage.setItem('magnesia:deseos', '{"tampoco":"una lista"}')
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
  await expect(enCabecera(page, 'Deseos 0 productos')).toBeVisible()
})

test('lo guardado de un producto retirado se descarta y lo demás sigue', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'magnesia:carrito',
      JSON.stringify([
        { id: 'producto-retirado', cantidad: 3 },
        { id: 'barra-z', cantidad: 2 },
      ]),
    )
    localStorage.setItem('magnesia:deseos', JSON.stringify(['producto-retirado', 'barra-z']))
  })
  await page.goto('/carrito')
  await expect(enCabecera(page, 'Carrito 2 unidades')).toBeVisible()
  await expect(enCabecera(page, 'Deseos 1 producto')).toBeVisible()
})

test('dos pestañas comparten el carrito', async ({ page, context }) => {
  await page.goto('/')
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
  const otra = await context.newPage()
  await otra.goto('/')
  await otra.getByRole('button', { name: 'Añadir al carrito: Banco plano' }).click()
  await expect(enCabecera(page, 'Carrito 1 unidad')).toBeVisible()
})

test('el aviso de tope se borra si el carrito baja desde otra pestaña', async ({ page, context }) => {
  await page.goto('/')
  const banco = page.getByRole('article').filter({ hasText: 'Banco plano' })
  for (let i = 0; i < 9; i++) await banco.getByRole('button', { name: /Añadir al carrito/ }).click()
  const estado = banco.getByRole('status')
  await expect(estado).toHaveText('Ya llevas las 8 que hay')
  await expect(estado).toHaveAttribute('data-rechazado')

  const otra = await context.newPage()
  await otra.goto('/')
  await otra.evaluate(() => localStorage.setItem('magnesia:carrito', '[{"id":"banco-plano","cantidad":2}]'))
  await expect(estado).toHaveText('Llevas 2 de 8')
  await expect(estado).not.toHaveAttribute('data-rechazado')
})

test('la cabecera cabe con el carrito y los deseos llenos', async ({ page }) => {
  // El peor caso posible: todas las existencias y todos los productos.
  const lineas = productos.flatMap(({ id, existencias, variantes }) =>
    variantes
      ? variantes.map((v) => ({ id, variante: v.id, cantidad: v.existencias }))
      : [{ id, cantidad: existencias }],
  )
  const unidades = productos.reduce((suma, producto) => suma + producto.existencias, 0)
  await page.addInitScript(
    ([carrito, deseos]) => {
      localStorage.setItem('magnesia:carrito', carrito!)
      localStorage.setItem('magnesia:deseos', deseos!)
    },
    [JSON.stringify(lineas), JSON.stringify(productos.map(({ id }) => id))],
  )
  await page.goto('/catalogo')
  await expect(enCabecera(page, `Carrito ${unidades} unidades`)).toBeVisible()
  await expect(enCabecera(page, `Deseos ${productos.length} productos`)).toBeVisible()

  for (const ancho of [320, 359, 360, 375, 390, 412, 429, 430, 739, 740, 768, 1280]) {
    await page.setViewportSize({ width: ancho, height: 800 })
    await sinDesplazamientoHorizontal(page)
    const { sobra, hueco } = await page.getByRole('banner').evaluate((cabecera) => {
      const fila = cabecera.firstElementChild!
      const [logo, nav] = [...fila.children].map((el) => el.getBoundingClientRect())
      const borde = fila.getBoundingClientRect().right - parseFloat(getComputedStyle(fila).paddingRight)
      return { sobra: nav!.right - borde, hueco: nav!.left - logo!.right }
    })
    expect(sobra, `a ${ancho} px la navegación invade el margen`).toBeLessThanOrEqual(0.5)
    expect(hueco, `a ${ancho} px el logo toca la navegación`).toBeGreaterThanOrEqual(7.5)
  }
})
