import { useId, useRef } from 'react'
import { Aspa } from './Aspa'
import estilos from './Catalogo.module.css'
import { LARGO_TEXTO, recortar } from './filtros'
import { useBorrador } from './useBorrador'

export function Buscador({ texto, alBuscar }: { texto: string; alBuscar: (texto: string) => void }) {
  const [borrador, setBorrador] = useBorrador(texto, alBuscar, recortar)
  const campo = useRef<HTMLInputElement>(null)
  const id = useId()
  return (
    <form
      role="search"
      className={estilos.buscador}
      onSubmit={(evento) => {
        evento.preventDefault()
        // Los resultados ya están: en el móvil, esto cierra el teclado para verlos.
        campo.current?.blur()
      }}
    >
      <label htmlFor={id} className="solo-lector">
        Buscar por nombre, marca o categoría
      </label>
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
        <circle cx="9.5" cy="9.5" r="6.5" />
        <path d="m14.5 14.5 5 5" strokeLinecap="round" />
      </svg>
      <input
        ref={campo}
        id={id}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Nombre, marca o categoría"
        maxLength={LARGO_TEXTO}
        value={borrador}
        onChange={(evento) => setBorrador(evento.target.value)}
      />
      {borrador && (
        <button
          type="button"
          className={estilos.borrar}
          aria-label="Borrar la búsqueda"
          onClick={() => {
            setBorrador('')
            campo.current?.focus()
          }}
        >
          <Aspa />
        </button>
      )}
    </form>
  )
}
