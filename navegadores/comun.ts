import { expect, type Page } from '@playwright/test'

/** El enlace de la cabecera, que lleva el contador en su nombre: «Carrito 2 unidades». */
export const enCabecera = (page: Page, nombre: string | RegExp) =>
  page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: nombre })

export async function sinDesplazamientoHorizontal(page: Page) {
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(sobra, 'píxeles que se salen por la derecha').toBeLessThanOrEqual(0)
}

/** Entrar directamente, recargar, salir a la portada y volver con el botón de atrás. */
export async function comprobarRuta(page: Page, direccion: string, titulo: string) {
  const encabezado = page.getByRole('heading', { level: 1, name: titulo, exact: true })
  await page.goto(direccion)
  await expect(encabezado).toBeVisible()
  await expect(page).toHaveTitle(`${titulo} | Magnesia`)
  await sinDesplazamientoHorizontal(page)

  await page.reload()
  await expect(encabezado).toBeVisible()

  await page.getByRole('link', { name: 'Magnesia, ir a la portada' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Carga la barra' })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(direccion)
  await expect(encabezado).toBeVisible()
}
