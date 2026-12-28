import { expect, test } from '@playwright/test'
import { comprobarRuta } from './comun'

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
