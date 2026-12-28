import { expect, test } from 'vitest'
import { campos, revisarEntrega, type Entrega } from './entrega'

const buena: Entrega = {
  nombre: 'Ana Ruiz',
  correo: 'ana@ejemplo.com',
  direccion: 'Calle Mayor 3, 2.º B',
  ciudad: 'Oviedo',
  postal: '33001',
  pais: 'España',
}

test('con todo bien no hay nada que corregir', () => {
  expect(revisarEntrega(buena)).toEqual({})
  expect(revisarEntrega({ ...buena, correo: ' ana.ruiz+casa@correo.ejemplo.com ' })).toEqual({})
})

test('un campo vacío o con solo espacios se pide', () => {
  for (const { id } of campos) {
    expect(Object.keys(revisarEntrega({ ...buena, [id]: '' }))).toEqual([id])
    expect(Object.keys(revisarEntrega({ ...buena, [id]: '   ' }))).toEqual([id])
  }
})

test.each([
  ['ana.ejemplo.com', /Le falta la @/],
  ['ana ruiz@ejemplo.com', /espacios/],
  ['ana@', /Revísalo/],
  ['ana@ejemplo', /Revísalo/],
  ['ana@ejemplo.', /Revísalo/],
  ['ana@@ejemplo.com', /Revísalo/],
])('el correo «%s» dice cómo corregirlo', (correo, mensaje) => {
  expect(revisarEntrega({ ...buena, correo }).correo).toMatch(mensaje)
})

test('el código postal vale en varios formatos', () => {
  for (const postal of ['33001', 'SW1A 1AA', '1000-205', 'C1425DKA', '101']) {
    expect(revisarEntrega({ ...buena, postal }), postal).toEqual({})
  }
  for (const postal of ['33', 'abc', '33001!', '123456789012']) {
    expect(revisarEntrega({ ...buena, postal }).postal, postal).toBeTruthy()
  }
})
