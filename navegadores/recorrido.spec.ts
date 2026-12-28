import { expect, type Locator, type Page } from '@playwright/test'
import { categorias, productos } from '../src/productos'
import { rutas } from '../src/tienda/rutas'
import { enCabecera, sinDesplazamientoHorizontal, test } from './comun'

const DATOS = {
  'Nombre y apellidos': 'Ana Ruiz',
  Correo: 'ana@ejemplo.com',
  Dirección: 'Calle Mayor 3, 2.º B',
  Ciudad: 'Oviedo',
  'Código postal': '33001',
  País: 'España',
}

const titulo = (page: Page, name: string) => page.getByRole('heading', { level: 1, name, exact: true })
const boton = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const enlace = (page: Page, name: string) => page.getByRole('main').getByRole('link', { name, exact: true })
const opcion = (page: Page, name: RegExp) => page.getByRole('radio', { name })
const campo = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true })

async function rellenar(page: Page) {
  for (const [etiqueta, valor] of Object.entries(DATOS)) await campo(page, etiqueta).fill(valor)
}

/** Pulsa el tabulador hasta llegar, como quien no usa ratón, y comprueba que el foco se ve. */
async function tabular(page: Page, destino: Locator) {
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab')
    if (await destino.evaluate((el) => el === document.activeElement)) {
      await expect(destino).toBeInViewport()
      return
    }
  }
  throw new Error(`Con el tabulador no se llega a ${destino}`)
}

/**
 * La página nueva está y ya tiene el foco. Pasa a `main` un instante después de verse el título: un tabulador que
 * llegara antes lo perdería.
 */
async function llegar(page: Page, nombre: string) {
  await expect(titulo(page, nombre)).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
}

async function pulsar(page: Page, destino: Locator) {
  await tabular(page, destino)
  await page.keyboard.press('Enter')
}

test('de la portada a la confirmación, recargando en cada paso', async ({ page }) => {
  await page.goto('/')
  await expect(titulo(page, 'Carga la barra')).toBeVisible()
  await enlace(page, 'Ver el catálogo').click()

  await expect(titulo(page, 'Catálogo')).toBeVisible()
  const filtros = boton(page, /^Filtros/)
  if (await filtros.isVisible()) await filtros.click()
  await page.getByRole('checkbox', { name: 'Discos' }).check()
  await page.getByRole('checkbox', { name: 'Tarugo' }).check()
  await expect(page).toHaveURL('/catalogo?categoria=discos&marca=tarugo')
  await page.reload()
  await expect(titulo(page, 'Discos')).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(3)
  await sinDesplazamientoHorizontal(page)

  await enlace(page, 'Disco olímpico de goma').click()
  await expect(titulo(page, 'Disco olímpico de goma')).toBeVisible()
  await page.getByText('25 kg', { exact: true }).click()
  await page.reload()
  await expect(opcion(page, /^25 kg/)).toBeChecked()
  await boton(page, 'Poner una más').click()
  await boton(page, 'Añadir al carrito: Disco olímpico de goma, 25 kg').click()
  await expect(enCabecera(page, 'Carrito 2 unidades')).toBeVisible()
  await sinDesplazamientoHorizontal(page)

  await enlace(page, 'Ver el carrito').click()
  await expect(titulo(page, 'Carrito')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('region', { name: 'Total' })).toContainText('$218.00')
  await sinDesplazamientoHorizontal(page)

  await enlace(page, 'Ir a la compra').click()
  await expect(titulo(page, 'Compra')).toBeVisible()
  await campo(page, 'Correo').fill(DATOS.Correo)
  await page.reload()
  // La página avisa de que recargar borra los datos de entrega. El pedido sigue ahí.
  await expect(campo(page, 'Correo')).toHaveValue('')
  await rellenar(page)
  // 50 kg: $24 de envío estándar.
  await boton(page, 'Pagar $242.00').click()

  await expect(titulo(page, 'Pedido hecho')).toBeVisible()
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
  await page.reload()
  await expect(titulo(page, 'Pedido hecho')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Resumen' })).toContainText('$242.00')
  await sinDesplazamientoHorizontal(page)
  await enlace(page, 'Ver el catálogo').click()
  await expect(titulo(page, 'Catálogo')).toBeVisible()
})

test('la tienda entera solo con el teclado', async ({ page }) => {
  await page.goto('/')
  await pulsar(page, enlace(page, 'Ver el catálogo'))
  await llegar(page, 'Catálogo')

  const filtros = boton(page, /^Filtros/)
  if (await filtros.isVisible()) await pulsar(page, filtros)
  await tabular(page, page.getByRole('checkbox', { name: 'Barras' }))
  await page.keyboard.press('Space')
  await expect(titulo(page, 'Barras')).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(4)

  await pulsar(page, enlace(page, 'Barra Z'))
  await llegar(page, 'Barra Z')
  await pulsar(page, boton(page, 'Añadir al carrito: Barra Z'))
  await pulsar(page, enlace(page, 'Ver el carrito'))
  await llegar(page, 'Carrito')
  await pulsar(page, enlace(page, 'Ir a la compra'))
  await llegar(page, 'Compra')

  for (const [etiqueta, valor] of Object.entries(DATOS)) {
    await tabular(page, campo(page, etiqueta))
    await page.keyboard.type(valor)
  }
  // Intro en un campo también paga.
  await page.keyboard.press('Enter')
  await llegar(page, 'Pedido hecho')
  await pulsar(page, enlace(page, 'Ver el catálogo'))
  await llegar(page, 'Catálogo')
})

test('un agotado, un pago rechazado y una vuelta atrás no rompen la compra', async ({ page }) => {
  await page.goto('/compra')
  await expect(page).toHaveURL('/carrito')
  await enlace(page, 'Ver el catálogo').click()

  // `force`: Playwright no pulsa lo que lleva `aria-disabled`, y aquí tiene que responder.
  await boton(page, 'Agotado: Barra hexagonal').click({ force: true })
  await expect(page.getByRole('article').filter({ hasText: 'Barra hexagonal' }).getByRole('status')).toHaveText(
    'No queda ninguna unidad',
  )
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()

  await boton(page, 'Añadir al carrito: Barra Z').click()
  await enCabecera(page, 'Carrito 1 unidad').click()
  await enlace(page, 'Ir a la compra').click()
  await rellenar(page)
  await opcion(page, /^Rápido/).check()
  await opcion(page, /^Pago rechazado/).check()
  await boton(page, 'Pagar $100.00').click()
  await expect(page.getByRole('alert')).toContainText('El pago se ha rechazado')

  await page.goBack()
  await expect(titulo(page, 'Carrito')).toBeVisible()
  await boton(page, 'Poner una más: Barra Z').click()
  await page.goForward()
  await expect(campo(page, 'Dirección')).toHaveValue(DATOS.Dirección)
  // 16 kg: dos de $79 y el mismo envío rápido, $21.
  await expect(opcion(page, /^Rápido/)).toBeChecked()
  await opcion(page, /^Pago aceptado/).check()
  await boton(page, 'Pagar $179.00').click()
  await expect(titulo(page, 'Pedido hecho')).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
})

test('ningún enlace lleva a una página que no existe', async ({ page }) => {
  test.slow()
  const pendientes = ['/', '/deseos', '/esto-no-existe']
  const vistas = new Set(pendientes)
  await page.addInitScript(() => {
    localStorage.setItem('magnesia:carrito', '[{"id":"barra-z","cantidad":1}]')
    localStorage.setItem('magnesia:deseos', '["banco-plano"]')
  })
  for (const direccion of pendientes) {
    await page.goto(direccion)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (direccion !== '/esto-no-existe') await expect(page, direccion).not.toHaveTitle(/^No encontrado/)
    const destinos = await page
      .getByRole('link', { includeHidden: true })
      .evaluateAll((enlaces) => enlaces.map((a) => a.getAttribute('href')))
    for (const destino of destinos) {
      expect(destino, `enlace en ${direccion}`).toMatch(/^\/|^#contenido$/)
      if (destino!.startsWith('/') && !vistas.has(destino!)) {
        vistas.add(destino!)
        pendientes.push(destino!)
      }
    }
  }
  // Se llega a todo pulsando enlaces, sin escribir ninguna dirección.
  const todas = [
    rutas.catalogo,
    rutas.carrito,
    rutas.deseos,
    rutas.compra,
    ...categorias.map(({ id }) => rutas.categoria(id)),
    ...productos.map(({ id }) => rutas.producto(id)),
  ]
  expect(todas.filter((direccion) => !vistas.has(direccion))).toEqual([])
})
