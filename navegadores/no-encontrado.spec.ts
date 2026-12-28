import { expect, test } from '@playwright/test'
import { sinDesplazamientoHorizontal } from './comun'

for (const direccion of ['/esto-no-existe', '/catalogo/discos', '/producto']) {
  test(`${direccion} muestra «no encontrado»`, async ({ page }) => {
    await page.goto(direccion)
    await expect(page.getByRole('heading', { level: 1, name: 'Aquí no hay nada' })).toBeVisible()
    await sinDesplazamientoHorizontal(page)
    await page.getByRole('main').getByRole('link', { name: 'Ver el catálogo' }).click()
    await expect(page).toHaveURL('/catalogo')
  })
}
