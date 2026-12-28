import { expect, test } from '@playwright/test'
import { comprobarRuta } from './comun'

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/producto/barra-z', 'Barra Z')
})

test('un producto que no existe muestra «no encontrado»', async ({ page }) => {
  await page.goto('/producto/no-existe')
  await expect(page.getByRole('heading', { level: 1, name: 'Aquí no hay nada' })).toBeVisible()
  await expect(page).toHaveURL('/producto/no-existe')
})
