import type { InputHTMLAttributes } from 'react'
import type { Prueba } from './pago'

export type CampoId = 'nombre' | 'correo' | 'direccion' | 'ciudad' | 'postal' | 'pais'
export type Entrega = Record<CampoId, string>

type Campo = {
  id: CampoId
  etiqueta: string
  ayuda?: string
  /** Lo que el navegador necesita para rellenarlo solo y abrir el teclado que toca. */
  atributos: InputHTMLAttributes<HTMLInputElement>
}

export const campos: readonly Campo[] = [
  {
    id: 'nombre',
    etiqueta: 'Nombre y apellidos',
    atributos: { autoComplete: 'name', autoCapitalize: 'words', spellCheck: false },
  },
  {
    id: 'correo',
    etiqueta: 'Correo',
    atributos: { type: 'email', inputMode: 'email', autoComplete: 'email', autoCapitalize: 'none', spellCheck: false },
  },
  {
    id: 'direccion',
    etiqueta: 'Dirección',
    ayuda: 'Calle, número y piso',
    atributos: { autoComplete: 'address-line1', autoCapitalize: 'words' },
  },
  { id: 'ciudad', etiqueta: 'Ciudad', atributos: { autoComplete: 'address-level2', autoCapitalize: 'words' } },
  {
    // Sin teclado numérico: en muchos países lleva letras.
    id: 'postal',
    etiqueta: 'Código postal',
    atributos: { autoComplete: 'postal-code', autoCapitalize: 'characters', autoCorrect: 'off', spellCheck: false },
  },
  { id: 'pais', etiqueta: 'País', atributos: { autoComplete: 'country-name', autoCapitalize: 'words' } },
]

const vacia: Entrega = { nombre: '', correo: '', direccion: '', ciudad: '', postal: '', pais: '' }

const reglas: Record<CampoId, (valor: string) => string | undefined> = {
  nombre: (valor) => (valor ? undefined : 'Escribe a nombre de quién va.'),
  correo(valor) {
    if (!valor) return 'Escribe tu correo.'
    if (/\s/.test(valor)) return 'Quita los espacios del correo.'
    if (!valor.includes('@')) return 'Le falta la @, como en ana@ejemplo.com.'
    if (!/^[^@]+@[^@.]+(\.[^@.]+)+$/.test(valor)) return 'Revísalo: tiene que ser como ana@ejemplo.com.'
  },
  direccion: (valor) => (valor ? undefined : 'Escribe la calle, el número y el piso.'),
  ciudad: (valor) => (valor ? undefined : 'Escribe la ciudad.'),
  postal(valor) {
    if (!valor) return 'Escribe el código postal.'
    // Cambia en cada país: solo se descarta lo que no vale en ninguno.
    if (!/\d/.test(valor)) return 'Le faltan los números.'
    if (!/^[a-z\d -]+$/i.test(valor)) return 'Usa solo números, letras y guiones.'
    if (valor.length < 3 || valor.length > 10) return 'Revísalo: tiene entre 3 y 10 caracteres.'
  },
  pais: (valor) => (valor ? undefined : 'Escribe el país.'),
}

/** Qué hay que corregir en cada campo. Sin errores, un objeto vacío. */
export function revisarEntrega(entrega: Entrega) {
  const errores: Partial<Record<CampoId, string>> = {}
  for (const { id } of campos) {
    const error = reglas[id](entrega[id].trim())
    if (error) errores[id] = error
  }
  return errores
}

type Borrador = {
  entrega: Entrega
  /** Sin elegir, el primero de los que haya. */
  envioId?: string
  prueba: Prueba
}

const nuevo: Borrador = { entrega: vacia, prueba: 'aceptado' }

/**
 * Lo escrito y lo elegido, por si se sale a cambiar el carrito y se vuelve. Solo en memoria: no se guarda en el
 * navegador ni se envía, y se borra al recargar o al terminar el pedido.
 */
let borrador = nuevo
export const leerBorrador = () => borrador
export function guardarBorrador(cambio: Partial<Borrador>) {
  borrador = { ...borrador, ...cambio }
}
export function olvidarBorrador() {
  borrador = nuevo
}
