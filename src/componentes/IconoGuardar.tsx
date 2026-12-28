import estilos from './IconoGuardar.module.css'

/** Corazón que se llena desde abajo. */
export function IconoGuardar({ relleno }: { relleno: boolean }) {
  return (
    <span className={estilos.icono} data-relleno={relleno || undefined} aria-hidden>
      <svg width="24" height="24" viewBox="0 0 24 24">
        <path d="M12 20.5 4.2 12.8a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z" className={estilos.fondo} />
        <path
          d="M12 20.5 4.2 12.8a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
