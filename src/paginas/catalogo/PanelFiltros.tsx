import type { CSSProperties, ReactNode } from 'react'
import { categorias } from '../../productos'
import estilos from './Catalogo.module.css'
import { marcas, type Filtros } from './filtros'
import { RangoPrecio } from './RangoPrecio'

type Props = {
  filtros: Filtros
  alCambiar: (parte: Partial<Filtros>, reemplazar?: boolean) => void
}

const alternar = <T,>(lista: readonly T[], opcion: T) =>
  lista.includes(opcion) ? lista.filter((otra) => otra !== opcion) : [...lista, opcion]

function Casilla({ puesta, alPulsar, children }: { puesta: boolean; alPulsar: () => void; children: ReactNode }) {
  return (
    <label className={estilos.casilla}>
      <input type="checkbox" checked={puesta} onChange={alPulsar} />
      {children}
    </label>
  )
}

export function PanelFiltros({ filtros, alCambiar }: Props) {
  return (
    <div className={estilos.grupos}>
      <fieldset className={estilos.grupo}>
        <legend>Categoría</legend>
        {categorias.map(({ id, nombre }) => (
          <Casilla
            key={id}
            puesta={filtros.categorias.includes(id)}
            alPulsar={() => alCambiar({ categorias: alternar(filtros.categorias, id) })}
          >
            {nombre}
            {/* Al marcarla, su disco corre por la manga hasta el tope. */}
            <span aria-hidden className={estilos.manga} style={{ '--disco': `var(--cat-${id})` } as CSSProperties} />
          </Casilla>
        ))}
      </fieldset>
      <fieldset className={estilos.grupo}>
        <legend>Marca</legend>
        {marcas.map(({ id, nombre }) => (
          <Casilla
            key={id}
            puesta={filtros.marcas.includes(id)}
            alPulsar={() => alCambiar({ marcas: alternar(filtros.marcas, id) })}
          >
            {nombre}
          </Casilla>
        ))}
      </fieldset>
      <div className={estilos.grupo}>
        <RangoPrecio desde={filtros.desde} hasta={filtros.hasta} alCambiar={(precio) => alCambiar(precio, true)} />
        <Casilla puesta={filtros.disponibles} alPulsar={() => alCambiar({ disponibles: !filtros.disponibles })}>
          Solo disponibles
        </Casilla>
      </div>
    </div>
  )
}
