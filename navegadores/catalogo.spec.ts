import { expect, test } from '@playwright/test'
import { comprobarRuta, enCabecera } from './comun'

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/catalogo', 'Catálogo')
})

test('la dirección puede traer una categoría', async ({ page }) => {
  await comprobarRuta(page, '/catalogo?categoria=pesas-rusas', 'Pesas rusas')
})

test('una categoría que no existe muestra todo el catálogo', async ({ page }) => {
  await page.goto('/catalogo?categoria=piscinas')
  await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible()
})

test('al quitar la categoría con el teclado el foco pasa al contenido', async ({ page }) => {
  await page.goto('/catalogo?categoria=discos')
  await page.getByRole('link', { name: 'Todo el catálogo' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Catálogo' })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
})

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
}
