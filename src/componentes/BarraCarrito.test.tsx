import { act, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test } from 'vitest'
import { categorias, productos } from '../productos'
import { almacenCarrito, anadirAlCarrito, cambiarCantidad, devolverAlCarrito, quitarDelCarrito, vaciarCarrito } from '../tienda/carrito'
import { Cabecera } from './Cabecera'

beforeEach(() => {
  localStorage.clear()
  almacenCarrito.recargar()
})

/** Pinta la cabecera y devuelve cómo leer las categorías de sus discos, desde el tope, y la cifra. */
function abrir() {
  const { container } = render(<Cabecera />, { wrapper: MemoryRouter })
  const enlace = container.querySelector('a[href="/carrito"]')!
  return {
    discos: () =>
      [...enlace.querySelectorAll('rect')].flatMap((el) => /^var\(--cat-(.+)\)$/.exec(el.getAttribute('fill')!)?.[1] ?? []),
    texto: () => enlace.textContent,
  }
}

const veces = (n: number, categoria: string) => Array<string>(n).fill(categoria)

test('dos discos y una barra son dos discos rojos y uno azul', () => {
  anadirAlCarrito('disco-olimpico-goma', '20kg', 2)
  anadirAlCarrito('barra-z')
  const { discos, texto } = abrir()
  expect(discos()).toEqual(['discos', 'discos', 'barras'])
  expect(texto()).toContain('3 unidades')
})

test.each(categorias.map(({ id }) => id))('una unidad de %s lleva su color', (categoria) => {
  const { id, variantes } = productos.find((p) => p.categoria === categoria && p.existencias > 0)!
  anadirAlCarrito(id, variantes?.find((v) => v.existencias > 0)?.id)
  expect(abrir().discos()).toEqual([categoria])
})

test('si no caben, cada producto conserva un disco y la cifra es la exacta', () => {
  anadirAlCarrito('disco-olimpico-goma', '20kg', 10)
  const { discos, texto } = abrir()
  expect(discos()).toEqual(veces(5, 'discos'))
  act(() => void anadirAlCarrito('barra-z', undefined, 3))
  expect(texto()).toContain('13 unidades')
  return waitFor(() => expect(discos()).toEqual([...veces(4, 'discos'), 'barras']))
})

test('sale el disco de lo que se quita y vuelve a su sitio', async () => {
  anadirAlCarrito('banco-plano')
  anadirAlCarrito('barra-z', undefined, 2)
  anadirAlCarrito('comba-cable')
  const { discos } = abrir()
  act(() => quitarDelCarrito('banco-plano'))
  await waitFor(() => expect(discos()).toEqual(['barras', 'barras', 'accesorios']))
  act(() => devolverAlCarrito({ id: 'banco-plano', cantidad: 1 }, 0))
  expect(discos()).toEqual(['bancos', 'barras', 'barras', 'accesorios'])
  act(() => void cambiarCantidad('barra-z', undefined, 1))
  await waitFor(() => expect(discos()).toEqual(['bancos', 'barras', 'accesorios']))
  act(() => vaciarCarrito())
  await waitFor(() => expect(discos()).toEqual([]))
})
