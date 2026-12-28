import { expect, test, type Page } from '@playwright/test'
import { productos } from '../src/productos'
import { comprobarRuta, enCabecera, sinDesplazamientoHorizontal } from './comun'

type Guardada = { id: string; variante?: string; cantidad: number }

const DISCO = 'Disco olímpico de goma'
const BANCO = 'Banco plano'
const HEXAGONAL = 'Barra hexagonal'
/** En el orden en que se guardaron: la página los enseña al revés. */
const TRES = ['barra-z', 'banco-plano', 'disco-olimpico-goma']

/** Entra en la página con eso guardado. Al recargar se conserva lo que haya. */
async function abrirCon(page: Page, deseos: string[], carrito: Guardada[] = []) {
  await page.addInitScript(
    ([enDeseos, enCarrito]) => {
      if (localStorage.getItem('magnesia:deseos') !== null) return
      localStorage.setItem('magnesia:deseos', enDeseos!)
      localStorage.setItem('magnesia:carrito', enCarrito!)
    },
    [JSON.stringify(deseos), JSON.stringify(carrito)],
  )
  await page.goto('/deseos')
  await expect(page.getByRole('heading', { level: 1, name: 'Lista de deseos' })).toBeVisible()
}

const fila = (page: Page, nombre: string) => page.getByRole('article', { name: nombre, exact: true })
const pasar = (page: Page, nombre: string) => fila(page, nombre).getByRole('button', { name: /^(Pasar al carrito|Agotado): / })
const quitar = (page: Page, nombre: string) => page.getByRole('button', { name: `Quitar de la lista: ${nombre}`, exact: true })
const deshacer = (page: Page, nombre: string) => page.getByRole('button', { name: `Deshacer: ${nombre}`, exact: true })
const estado = (page: Page, nombre: string) => fila(page, nombre).getByRole('status')
const verCarrito = (page: Page) => page.getByRole('link', { name: 'Ver el carrito' })
const vacia = (page: Page) => page.getByRole('heading', { name: 'No tienes nada guardado' })
const nombres = (page: Page) =>
  page.getByRole('article').evaluateAll((filas) => filas.map((el) => el.getAttribute('aria-label')))
const guardado = (page: Page, clave: 'deseos' | 'carrito') =>
  page.evaluate((c) => JSON.parse(localStorage.getItem(`magnesia:${c}`) ?? '[]') as unknown[], clave)
/** Dos clics seguidos en el mismo punto son un doble toque, y el segundo se ignora. Esto los separa. */
const otroGesto = (page: Page) => page.waitForTimeout(600)

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/deseos', 'Lista de deseos')
})

test('lo guardado en la portada, el catálogo y una ficha está en la lista, lo último primero, y sigue al recargar', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: `Guardar: ${BANCO}` }).click()
  await enCabecera(page, 'Catálogo').click()
  await page.getByRole('button', { name: `Guardar: ${HEXAGONAL}` }).click()
  await page.goto('/producto/disco-olimpico-goma')
  await page.getByRole('button', { name: `Guardar: ${DISCO}` }).click()
  await enCabecera(page, 'Deseos 3 productos').click()

  await expect(page).toHaveURL('/deseos')
  await expect(page.getByRole('article')).toHaveCount(3)
  expect(await nombres(page)).toEqual([DISCO, HEXAGONAL, BANCO])
  await page.reload()
  await expect(page.getByRole('article')).toHaveCount(3)
  expect(await nombres(page)).toEqual([DISCO, HEXAGONAL, BANCO])
})

test('se llega a la lista desde cualquier página', async ({ page }) => {
  await abrirCon(page, TRES)
  for (const direccion of ['/', '/catalogo', '/producto/barra-z', '/carrito', '/compra', '/no-existe']) {
    await page.goto(direccion)
    await enCabecera(page, 'Deseos 3 productos').click()
    await expect(page.getByRole('article')).toHaveCount(3)
  }
})

test('enseña precio y existencias, y los de la variante al elegirla', async ({ page }) => {
  await abrirCon(page, TRES)
  await expect(fila(page, BANCO)).toContainText('$139.00')
  await expect(estado(page, BANCO)).toHaveText('Quedan 8')

  await expect(fila(page, DISCO)).toContainText('Desde $34.00')
  await expect(estado(page, DISCO)).toHaveText('Quedan 46 en total')
  await page.getByLabel(`Peso de ${DISCO}`).selectOption('25kg')
  await expect(fila(page, DISCO)).toContainText('$109.00')
  await expect(fila(page, DISCO)).not.toContainText('Desde')
  await expect(estado(page, DISCO)).toHaveText('Quedan 4')

  await fila(page, DISCO).getByRole('link', { name: DISCO }).click()
  await expect(page).toHaveURL('/producto/disco-olimpico-goma?variante=25kg')
})

test('pasar al carrito lo añade, lo quita de la lista y lleva al carrito', async ({ page }) => {
  await abrirCon(page, TRES, [{ id: 'banco-plano', cantidad: 2 }])
  await expect(estado(page, BANCO)).toHaveText('Llevas 2 de 8')
  await pasar(page, BANCO).click()
  await expect(fila(page, BANCO)).toHaveCount(0)
  await expect(page.getByText(`${BANCO}: ya está en el carrito.`)).toBeVisible()
  await expect(enCabecera(page, 'Deseos 2 productos')).toBeVisible()
  await expect(enCabecera(page, 'Carrito 3 unidades')).toBeVisible()
  expect(await guardado(page, 'carrito')).toEqual([{ id: 'banco-plano', cantidad: 3 }])
  expect(await guardado(page, 'deseos')).toEqual(['barra-z', 'disco-olimpico-goma'])

  await expect(verCarrito(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/carrito')
  await page.goBack()
  await expect(page.getByRole('article')).toHaveCount(2)
})

test('si ya se llevan todas, no se quita de la lista y dice por qué', async ({ page }) => {
  await abrirCon(page, TRES, [{ id: 'banco-plano', cantidad: 8 }])
  await expect(estado(page, BANCO)).toHaveText('Ya llevas las 8 que hay')
  await expect(pasar(page, BANCO)).toHaveAttribute('aria-disabled', 'true')
  // Se puede pulsar: responde con el motivo. Playwright esperaría a que se active.
  await pasar(page, BANCO).click({ force: true })
  await expect(estado(page, BANCO)).toHaveText('Ya llevas las 8 que hay. Sigue en tu lista.')
  await expect(estado(page, BANCO)).toHaveAttribute('data-rechazado')
  expect(await guardado(page, 'deseos')).toEqual(TRES)
  expect(await guardado(page, 'carrito')).toEqual([{ id: 'banco-plano', cantidad: 8 }])
})

test('con variantes pide elegir una y solo entonces lo pasa', async ({ page }) => {
  await abrirCon(page, TRES, [{ id: 'disco-olimpico-goma', variante: '25kg', cantidad: 4 }])
  const peso = page.getByLabel(`Peso de ${DISCO}`)
  await expect(peso).toHaveValue('')
  await pasar(page, DISCO).click()
  await expect(estado(page, DISCO)).toHaveText('Elige peso para pasarlo al carrito')
  await expect(peso).toBeFocused()
  expect(await guardado(page, 'deseos')).toEqual(TRES)
  expect(await guardado(page, 'carrito')).toHaveLength(1)

  // Una agotada y una de la que ya se llevan todas tampoco pasan.
  await peso.selectOption('15kg')
  await expect(estado(page, DISCO)).toHaveText('Sin existencias')
  await pasar(page, DISCO).click({ force: true })
  await expect(estado(page, DISCO)).toHaveText('No queda ninguna unidad. Sigue en tu lista.')
  await peso.selectOption('25kg')
  await pasar(page, DISCO).click({ force: true })
  await expect(estado(page, DISCO)).toHaveText('Ya llevas las 4 que hay. Sigue en tu lista.')
  expect(await guardado(page, 'carrito')).toHaveLength(1)

  await peso.selectOption('20kg')
  await pasar(page, DISCO).click()
  await expect(page.getByText(`${DISCO}, 20 kg: ya está en el carrito.`)).toBeVisible()
  expect(await guardado(page, 'carrito')).toContainEqual({ id: 'disco-olimpico-goma', variante: '20kg', cantidad: 1 })
  expect(await guardado(page, 'deseos')).toEqual(['barra-z', 'banco-plano'])
})

test('un agotado se distingue y no pasa al carrito', async ({ page }) => {
  await abrirCon(page, ['barra-hexagonal', 'banco-plano'])
  await expect(pasar(page, HEXAGONAL)).toHaveText('Agotado')
  await expect(pasar(page, HEXAGONAL)).toHaveAttribute('aria-disabled', 'true')
  await expect(estado(page, HEXAGONAL)).toHaveText('Sin existencias')
  await expect(fila(page, HEXAGONAL)).toHaveAttribute('data-agotado')
  await expect(fila(page, BANCO)).not.toHaveAttribute('data-agotado')
  await pasar(page, HEXAGONAL).click({ force: true })
  await expect(estado(page, HEXAGONAL)).toHaveText('No queda ninguna unidad. Sigue en tu lista.')
  expect(await guardado(page, 'carrito')).toEqual([])
  expect(await guardado(page, 'deseos')).toHaveLength(2)
})

test('vacía explica para qué sirve y lleva al catálogo', async ({ page }) => {
  await abrirCon(page, [])
  await expect(vacia(page)).toBeVisible()
  await expect(page.getByText('Esta lista es para lo que te interesa y todavía no vas a comprar.')).toBeVisible()
  await page.getByRole('link', { name: 'Ver el catálogo' }).click()
  await expect(page).toHaveURL('/catalogo')
})

test('con el teclado, el foco pasa de «Quitar» a «Deshacer» y vuelve, también al vaciarla', async ({ page }) => {
  await abrirCon(page, TRES)
  for (const nombre of [BANCO, 'Barra Z', DISCO]) {
    await quitar(page, nombre).focus()
    await page.keyboard.press('Enter')
    await expect(deshacer(page, nombre)).toBeFocused()
    await expect(deshacer(page, nombre)).toBeInViewport()
  }
  await expect(vacia(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(quitar(page, DISCO)).toBeFocused()
  // Desde ahí se sigue por donde se iba.
  await page.keyboard.press('Tab')
  await expect(deshacer(page, BANCO)).toBeFocused()
})

test('mantener Intro no deshace lo que acaba de quitar', async ({ page }) => {
  await abrirCon(page, TRES)
  await quitar(page, BANCO).focus()
  await page.keyboard.down('Enter')
  await expect(deshacer(page, BANCO)).toBeFocused()
  await page.keyboard.down('Enter') // Otra vez sin soltar: es la repetición del teclado.
  await page.keyboard.up('Enter')
  expect(await guardado(page, 'deseos')).toHaveLength(2)
})

const CINCO = ['comba-cable', 'cierres-barra', 'barra-z', 'banco-plano', 'bloque-magnesia']

// Al encogerse la fila, lo de abajo sube: el segundo toque cae donde había otra cosa.
for (const espera of [30, 120, 200, 350]) {
  test(`un doble toque a ${espera} ms solo cuenta una vez`, async ({ page, hasTouch }) => {
    await abrirCon(page, CINCO)
    const tocar = async (boton: ReturnType<typeof quitar>) => {
      await otroGesto(page)
      await boton.scrollIntoViewIfNeeded()
      const { x, y, width, height } = (await boton.boundingBox())!
      const punto = [x + width / 2, y + height / 2] as const
      const pulsar = () => (hasTouch ? page.touchscreen.tap(...punto) : page.mouse.click(...punto))
      await pulsar()
      await page.waitForTimeout(espera)
      await pulsar()
      await page.waitForTimeout(100)
      await expect(page).toHaveURL('/deseos')
    }
    for (const nombre of [BANCO, 'Comba de cable']) {
      await tocar(quitar(page, nombre))
      await expect(deshacer(page, nombre)).toBeFocused()
      expect(await guardado(page, 'deseos')).toHaveLength(4)
      expect(await guardado(page, 'carrito')).toEqual([])
      await tocar(deshacer(page, nombre))
      expect(await guardado(page, 'deseos')).toEqual(CINCO)
    }
    await tocar(pasar(page, BANCO))
    expect(await guardado(page, 'deseos')).toEqual(CINCO.filter((id) => id !== 'banco-plano'))
    expect(await guardado(page, 'carrito')).toEqual([{ id: 'banco-plano', cantidad: 1 }])
  })
}

test('quitar varios seguidos en sitios distintos no espera a nada', async ({ page }) => {
  await abrirCon(page, CINCO)
  await page.evaluate(async () => {
    for (const boton of document.querySelectorAll<HTMLElement>('button[aria-label^="Quitar de la lista"]')) {
      const { x, y } = boton.getBoundingClientRect()
      boton.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }))
      await new Promise(requestAnimationFrame)
    }
  })
  await expect(page.getByRole('button', { name: /^Deshacer/ })).toHaveCount(5)
})

test('deshacer devuelve cada uno a su sitio, en cualquier orden y con su variante', async ({ page }) => {
  await abrirCon(page, TRES)
  await page.getByLabel(`Peso de ${DISCO}`).selectOption('20kg')
  for (const nombre of [BANCO, DISCO, 'Barra Z']) {
    await quitar(page, nombre).click()
    await otroGesto(page)
  }
  for (const nombre of [BANCO, 'Barra Z', DISCO]) {
    await deshacer(page, nombre).click()
    await otroGesto(page)
  }
  await expect(page.getByRole('article')).toHaveCount(3)
  expect(await nombres(page)).toEqual([DISCO, BANCO, 'Barra Z'])
  expect(await guardado(page, 'deseos')).toEqual(TRES)
  await expect(page.getByLabel(`Peso de ${DISCO}`)).toHaveValue('20kg')
})

test('lo que cambia en otra pestaña aparece aquí y el foco no se pierde', async ({ page, context }) => {
  await abrirCon(page, TRES)
  const otra = await context.newPage()
  await otra.goto('/deseos')
  await quitar(page, BANCO).focus()
  await quitar(otra, BANCO).click()
  await expect(fila(page, BANCO)).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()

  // Lo que se quita aquí y se vuelve a guardar allí ya no se puede deshacer.
  await quitar(page, DISCO).click()
  await otra.goto('/producto/disco-olimpico-goma')
  await otra.getByRole('button', { name: `Guardar: ${DISCO}` }).click()
  await expect(fila(page, DISCO)).toBeVisible()
  await expect(deshacer(page, DISCO)).toHaveCount(0)
})

test('cabe con todo el catálogo guardado, a cualquier ancho', async ({ page }) => {
  await abrirCon(page, productos.map(({ id }) => id))
  await expect(page.getByRole('article')).toHaveCount(productos.length)
  for (const ancho of [320, 375, 600, 768, 1023, 1280]) {
    await page.setViewportSize({ width: ancho, height: 800 })
    await sinDesplazamientoHorizontal(page)
    // Nada se sale de su fila ni pisa a lo de al lado.
    const fallos = await page.getByRole('article').evaluateAll((filas) =>
      filas.flatMap((el) => {
        const caja = el.getBoundingClientRect()
        const piezas = [...el.querySelectorAll('h2, [class*=precio], [class*=controles] > *')].map((p) =>
          p.getBoundingClientRect(),
        )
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

test('nada se mueve de sitio al avisar de que falta la variante', async ({ page }) => {
  await abrirCon(page, TRES)
  await page.waitForTimeout(500) // Que termine la llegada.
  const altura = () => fila(page, 'Barra Z').evaluate((el) => Math.round(el.getBoundingClientRect().y + scrollY))
  const antes = await altura()
  await pasar(page, DISCO).click()
  await expect(estado(page, DISCO)).toHaveAttribute('data-rechazado')
  expect(await altura()).toBe(antes)
})

test('con movimiento reducido quitar, deshacer y pasar funcionan igual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await abrirCon(page, TRES)
  await quitar(page, BANCO).click()
  await expect(deshacer(page, BANCO)).toBeFocused()
  await otroGesto(page)
  await deshacer(page, BANCO).click()
  await expect(quitar(page, BANCO)).toBeFocused()
  await otroGesto(page)
  await pasar(page, BANCO).click()
  await expect(verCarrito(page)).toBeFocused()
  expect(await guardado(page, 'deseos')).toEqual(['barra-z', 'disco-olimpico-goma'])
})
