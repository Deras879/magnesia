import { expect, type Page } from '@playwright/test'
import { productos } from '../src/productos'
import { comprobarRuta, enCabecera, sinDesplazamientoHorizontal, test } from './comun'

type Guardada = { id: string; variante?: string; cantidad: number }

/** 2 × $109 + $79 = $297, y 58 kg: el envío estándar son $45. */
const PEDIDO: Guardada[] = [
  { id: 'disco-olimpico-goma', variante: '25kg', cantidad: 2 },
  { id: 'barra-z', cantidad: 1 },
]
const DATOS = {
  'Nombre y apellidos': 'Ana Ruiz',
  Correo: 'ana@ejemplo.com',
  Dirección: 'Calle Mayor 3, 2.º B',
  Ciudad: 'Oviedo',
  'Código postal': '33001',
  País: 'España',
}

async function abrirCon(page: Page, lineas: Guardada[], direccion = '/compra') {
  await page.addInitScript((texto) => {
    if (localStorage.getItem('magnesia:carrito') === null) localStorage.setItem('magnesia:carrito', texto)
  }, JSON.stringify(lineas))
  await page.goto(direccion)
}

const campo = (page: Page, etiqueta: string) => page.getByRole('textbox', { name: etiqueta, exact: true })
const pagar = (page: Page) => page.getByRole('button', { name: /^Pagar|^Comprobando/ })
const resumen = (page: Page) => page.getByRole('region', { name: /Tu pedido|Resumen/ })
const titulo = (page: Page, name: string) => page.getByRole('heading', { level: 1, name, exact: true })
const numero = (page: Page) => page.getByText(/^MG-[2-9A-Z]{8}$/)
const guardado = (page: Page) => page.evaluate(() => localStorage.getItem('magnesia:carrito'))

async function rellenar(page: Page) {
  for (const [etiqueta, valor] of Object.entries(DATOS)) await campo(page, etiqueta).fill(valor)
}

async function conservaLoEscrito(page: Page) {
  for (const [etiqueta, valor] of Object.entries(DATOS)) await expect(campo(page, etiqueta)).toHaveValue(valor)
}

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  await comprobarRuta(page, '/compra', 'Compra')
})

test('del catálogo a la confirmación', async ({ page }) => {
  const peticiones: string[] = []
  page.on('request', (peticion) => peticiones.push(`${peticion.method()} ${peticion.url()} ${peticion.postData() ?? ''}`))

  await page.goto('/catalogo')
  await page.getByRole('button', { name: 'Añadir al carrito: Barra Z' }).click()
  await enCabecera(page, 'Carrito 1 unidad').click()
  await page.getByRole('link', { name: 'Ir a la compra' }).click()
  await expect(titulo(page, 'Compra')).toBeVisible()
  await expect(page.getByRole('main')).toContainText('No se cobra ni se envía nada')

  await rellenar(page)
  // 8 kg: $79 y $12 de envío estándar o $21 de rápido.
  await expect(resumen(page)).toContainText('$91.00')
  await page.getByRole('radio', { name: /^Rápido/ }).check()
  await expect(resumen(page)).toContainText('Envío (rápido)$21.00')
  await expect(pagar(page)).toHaveText('Pagar $100.00')
  await pagar(page).click()

  await expect(titulo(page, 'Pedido hecho')).toBeVisible()
  await expect(page).toHaveURL('/compra/pedido')
  await expect(page).toHaveTitle('Pedido hecho | Magnesia')
  await expect(page.getByRole('main')).toBeFocused()
  await expect(numero(page)).toBeVisible()
  await expect(resumen(page)).toContainText('Barra Z')
  await expect(resumen(page)).toContainText('$79.00')
  await expect(resumen(page)).toContainText('$21.00')
  await expect(resumen(page)).toContainText('$100.00')
  await expect(page.getByRole('main')).toContainText('No se ha cobrado nada')
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
  await sinDesplazamientoHorizontal(page)

  // Nada de lo escrito queda en el navegador ni ha salido de él.
  const donde = await page.evaluate(() =>
    JSON.stringify([{ ...localStorage }, { ...sessionStorage }, history.state, location.href, document.cookie]),
  )
  const servidor = new URL(page.url()).origin
  expect(peticiones.filter((peticion) => !peticion.startsWith(`GET ${servidor}/`))).toEqual([])
  for (const valor of Object.values(DATOS)) {
    expect(donde).not.toContain(valor)
    expect(decodeURIComponent(peticiones.join())).not.toContain(valor)
  }

  // Una compra nueva empieza con el formulario vacío.
  await page.getByRole('link', { name: 'Ver el catálogo' }).click()
  await page.getByRole('button', { name: 'Añadir al carrito: Barra Z' }).click()
  await enCabecera(page, 'Carrito 1 unidad').click()
  await page.getByRole('link', { name: 'Ir a la compra' }).click()
  for (const etiqueta of Object.keys(DATOS)) await expect(campo(page, etiqueta)).toHaveValue('')
})

test('un pago rechazado lo explica y se puede reintentar sin perder nada', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  const antes = await guardado(page)
  await rellenar(page)
  await page.getByRole('radio', { name: /^Hasta dentro de casa/ }).check()
  await page.getByRole('radio', { name: /^Pago rechazado/ }).check()
  await pagar(page).click()

  const aviso = page.getByRole('alert')
  await expect(aviso).toContainText('El pago se ha rechazado')
  await expect(aviso).toContainText('No se ha hecho ningún pedido')
  await expect(aviso).toBeInViewport({ ratio: 1 })
  await expect(page).toHaveURL('/compra')
  await conservaLoEscrito(page)
  await expect(page.getByRole('radio', { name: /^Hasta dentro de casa/ })).toBeChecked()
  expect(await guardado(page)).toBe(antes)
  expect(await page.evaluate(() => sessionStorage.getItem('magnesia:pedido'))).toBeNull()

  await page.getByRole('radio', { name: /^Pago aceptado/ }).check()
  await pagar(page).click()
  await expect(aviso).toBeEmpty()
  await expect(titulo(page, 'Pedido hecho')).toBeVisible()
  // $297 y $85.
  await expect(resumen(page)).toContainText('$382.00')
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
})

test('los errores salen junto a su campo y el foco va al primero', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  await campo(page, 'Nombre y apellidos').fill('Ana Ruiz')
  await campo(page, 'Correo').fill('ana.ejemplo.com')
  await expect(campo(page, 'Correo')).toHaveAttribute('aria-invalid', 'false')
  await campo(page, 'Correo').blur()
  await expect(campo(page, 'Correo')).toHaveAccessibleDescription('Le falta la @, como en ana@ejemplo.com.')

  await pagar(page).click()
  await expect(campo(page, 'Correo')).toBeFocused()
  await expect(campo(page, 'Correo')).toBeInViewport({ ratio: 1 })
  await expect(page.getByText('Correo', { exact: true })).toBeInViewport({ ratio: 1 })
  for (const [etiqueta, error] of [
    ['Dirección', 'Escribe la calle, el número y el piso.'],
    ['Ciudad', 'Escribe la ciudad.'],
    ['Código postal', 'Escribe el código postal.'],
    ['País', 'Escribe el país.'],
  ] as const) {
    await expect(campo(page, etiqueta)).toHaveAttribute('aria-invalid', 'true')
    await expect(campo(page, etiqueta)).toHaveAccessibleDescription(error)
  }

  await campo(page, 'Correo').fill('ana@ejemplo.com')
  await expect(campo(page, 'Correo')).toHaveAttribute('aria-invalid', 'false')
  await pagar(page).click()
  await expect(campo(page, 'Dirección')).toBeFocused()
  await expect(page).toHaveURL('/compra')
})

test('salir de un campo con un error no mueve lo de abajo', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  const altura = () => page.evaluate(() => document.documentElement.scrollHeight)
  const antes = await altura()
  await campo(page, 'Correo').fill('ana@ejemplo')
  await campo(page, 'Correo').blur()
  await expect(campo(page, 'Correo')).toHaveAttribute('aria-invalid', 'true')
  await pagar(page).click()
  await expect(campo(page, 'País')).toHaveAttribute('aria-invalid', 'true')
  expect(await altura()).toBe(antes)
})

test('pulsar muchas veces hace un solo pedido', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (clave, valor) {
      if (clave === 'magnesia:pedido') document.documentElement.dataset.pedidos += '|'
      original.call(this, clave, valor)
    }
  })
  await abrirCon(page, PEDIDO)
  await page.evaluate(() => (document.documentElement.dataset.pedidos = ''))
  await rellenar(page)
  // En el mismo instante, sin que React pinte entre uno y otro, y después también con el ratón y el teclado.
  await pagar(page).evaluate((boton: HTMLButtonElement) => {
    boton.click()
    boton.click()
  })
  await pagar(page).dblclick()
  await pagar(page).press('Enter')
  await campo(page, 'País').press('Enter')
  await expect(numero(page)).toBeVisible()
  const primero = await numero(page).textContent()
  await page.waitForTimeout(1200) // Más de lo que tarda un pago: si hubiera otro en marcha, ya habría llegado.
  await expect(numero(page)).toHaveText(primero!)
  expect(await page.evaluate(() => document.documentElement.dataset.pedidos)).toBe('|')
})

test('con el carrito vacío, la compra y la confirmación llevan al carrito', async ({ page }) => {
  for (const direccion of ['/compra', '/compra/pedido']) {
    await page.goto(direccion)
    await expect(page).toHaveURL('/carrito')
    await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
  }
})

test('recargar la confirmación, o volver atrás, no repite el pedido', async ({ page }) => {
  await abrirCon(page, PEDIDO, '/carrito')
  await page.getByRole('link', { name: 'Ir a la compra' }).click()
  await rellenar(page)
  await pagar(page).click()
  await expect(enCabecera(page, 'Carrito 0 unidades')).toBeVisible()
  const primero = await numero(page).textContent()

  await page.reload()
  await expect(numero(page)).toHaveText(primero!)
  await expect(resumen(page)).toContainText('$342.00')
  // También con algo nuevo en el carrito, que no se toca.
  await page.evaluate(() => localStorage.setItem('magnesia:carrito', '[{"id":"barra-z","cantidad":1}]'))
  await page.reload()
  await expect(numero(page)).toHaveText(primero!)
  await expect(enCabecera(page, 'Carrito 1 unidad')).toBeVisible()

  await page.goBack()
  await expect(page).toHaveURL('/carrito')
})

test('el envío y el total cambian al cruzar un tramo de peso', async ({ page }) => {
  // 20 kg justos: $89 y $12. Con un bloque de magnesia más, 20.45 kg: $101 y $24.
  await abrirCon(page, [{ id: 'disco-olimpico-goma', variante: '20kg', cantidad: 1 }])
  await expect(page.getByText('Tu pedido pesa 20 kg.')).toBeVisible()
  await expect(pagar(page)).toHaveText('Pagar $101.00')
  await page.goto('/producto/bloque-magnesia')
  await page.getByRole('button', { name: 'Añadir al carrito: Bloques de magnesia' }).click()
  await page.goto('/compra')
  await expect(page.getByText('Tu pedido pesa 20.45 kg.')).toBeVisible()
  await expect(pagar(page)).toHaveText('Pagar $125.00')
})

test('salir a cambiar el carrito y volver conserva lo escrito y lo elegido, y salir a mitad del pago no compra', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  await rellenar(page)
  await page.getByRole('radio', { name: /^Rápido/ }).check()
  await page.getByRole('radio', { name: /^Pago rechazado/ }).check()
  await pagar(page).click()
  await enCabecera(page, 'Carrito 3 unidades').click()
  await page.waitForTimeout(1200) // Más de lo que tarda el pago.
  await expect(page).toHaveURL('/carrito')
  await expect(enCabecera(page, 'Carrito 3 unidades')).toBeVisible()
  await page.getByRole('link', { name: 'Ir a la compra' }).click()
  await conservaLoEscrito(page)
  await expect(page.getByRole('radio', { name: /^Rápido/ })).toBeChecked()
  await expect(page.getByRole('radio', { name: /^Pago rechazado/ })).toBeChecked()
  // $297 y $79.
  await expect(pagar(page)).toHaveText('Pagar $376.00')
})

test('si el carrito cambia desde otra pestaña mientras se paga, no se hace el pedido', async ({ page, context }) => {
  await abrirCon(page, PEDIDO)
  const otra = await context.newPage()
  await otra.goto('/producto/barra-z')
  await rellenar(page)
  await pagar(page).click()
  await otra.evaluate(() => localStorage.setItem('magnesia:carrito', '[{"id":"barra-z","cantidad":2}]'))
  await expect(page.getByRole('alert')).toContainText('Tu carrito ha cambiado mientras pagabas')
  await conservaLoEscrito(page)
  // 16 kg: $158 y $12.
  await expect(pagar(page)).toHaveText('Pagar $170.00')

  await otra.evaluate(() => localStorage.setItem('magnesia:carrito', '[]'))
  await expect(page).toHaveURL('/carrito')
})

test('se completa entera con el teclado', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  await campo(page, 'Nombre y apellidos').focus()
  for (const valor of Object.values(DATOS)) {
    await page.keyboard.type(valor)
    await page.keyboard.press('Tab')
  }
  await expect(page.getByRole('radio', { name: /^Estándar/ })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: /^Rápido/ })).toBeChecked()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('radio', { name: /^Pago aceptado/ })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Tab')
  await expect(pagar(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alert')).toContainText('El pago se ha rechazado')
  await expect(pagar(page)).toBeFocused()

  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(titulo(page, 'Pedido hecho')).toBeVisible()
  // $297 y $79.
  await expect(resumen(page)).toContainText('$376.00')
})

test('los campos se autocompletan, abren su teclado y ninguno es de tarjeta', async ({ page }) => {
  await abrirCon(page, PEDIDO)
  const atributos = await page.getByRole('main').getByRole('textbox').evaluateAll((entradas) =>
    entradas.map((el) => {
      const { type, inputMode, autocomplete } = el as HTMLInputElement
      return [type, inputMode, autocomplete]
    }),
  )
  expect(atributos).toEqual([
    ['text', '', 'name'],
    ['email', 'email', 'email'],
    ['text', '', 'address-line1'],
    ['text', '', 'address-level2'],
    ['text', '', 'postal-code'],
    ['text', '', 'country-name'],
  ])
})

test('cabe a cualquier ancho, también con todo el catálogo', async ({ page }) => {
  await abrirCon(
    page,
    productos.flatMap(({ id, existencias, variantes }) =>
      (variantes?.map((v) => ({ id, variante: v.id, cantidad: v.existencias })) ?? [{ id, cantidad: existencias }]).filter(
        (linea) => linea.cantidad > 0,
      ),
    ),
  )
  const anchos = [320, 375, 768, 960, 1280]
  await pagar(page).click()
  for (const ancho of anchos) {
    await page.setViewportSize({ width: ancho, height: 800 })
    await sinDesplazamientoHorizontal(page)
  }
  await rellenar(page)
  await pagar(page).click()
  await expect(numero(page)).toBeVisible()
  for (const ancho of anchos) {
    await page.setViewportSize({ width: ancho, height: 800 })
    await sinDesplazamientoHorizontal(page)
  }
})

test('con movimiento reducido se compra igual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await abrirCon(page, PEDIDO)
  await pagar(page).click()
  await expect(campo(page, 'Nombre y apellidos')).toBeFocused()
  await rellenar(page)
  await pagar(page).click()
  await expect(numero(page)).toBeVisible()
})
