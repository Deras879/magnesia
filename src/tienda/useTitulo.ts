import { useEffect } from 'react'

/** Título de la pestaña. Cada página pone el suyo; la portada, ninguno. */
export function useTitulo(titulo?: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | Magnesia` : 'Magnesia, material de gimnasio'
  }, [titulo])
}
