import { test } from '@playwright/test'
import { comprobarRuta } from './comun'

test('se entra, se recarga y se vuelve', async ({ page }) => {
  await comprobarRuta(page, '/carrito', 'Carrito')
})
