import type { CSSProperties } from 'react'
import estilos from './Catalogo.module.css'
import { describirPrecio, PRECIO_TOPE, type Filtros } from './filtros'
import { useBorrador } from './useBorrador'

type Props = {
  desde?: number
  hasta?: number
  alCambiar: (precio: Pick<Filtros, 'desde'> | Pick<Filtros, 'hasta'>) => void
}

const escala = { type: 'range', min: 0, max: PRECIO_TOPE, step: 5 } as const
const enEscala = (dolares: number) => Math.min(dolares / PRECIO_TOPE, 1)

/** Una barra con dos cierres: lo que queda entre ellos es el precio que se busca. */
export function RangoPrecio({ desde, hasta, alCambiar }: Props) {
  const [minimo, setMinimo] = useBorrador(desde ?? 0, (v) => alCambiar({ desde: v || undefined }))
  const [maximo, setMaximo] = useBorrador(hasta ?? PRECIO_TOPE, (v) =>
    alCambiar({ hasta: v < PRECIO_TOPE ? v : undefined }),
  )
  return (
    <fieldset className={estilos.grupo}>
      <legend>Precio</legend>
      <p className={estilos.precio}>
        {describirPrecio(minimo || undefined, maximo < PRECIO_TOPE ? maximo : undefined)}
      </p>
      <div
        className={estilos.rango}
        style={{ '--desde': enEscala(minimo), '--hasta': enEscala(maximo) } as CSSProperties}
      >
        {/* Un cierre no pasa por encima del otro. */}
        <input
          {...escala}
          aria-label="Precio mínimo"
          aria-valuetext={`$${minimo}`}
          value={minimo}
          onChange={(evento) => setMinimo(Math.min(Number(evento.target.value), maximo))}
        />
        <input
          {...escala}
          aria-label="Precio máximo"
          aria-valuetext={maximo < PRECIO_TOPE ? `$${maximo}` : 'Sin máximo'}
          value={maximo}
          onChange={(evento) => setMaximo(Math.max(Number(evento.target.value), minimo))}
        />
      </div>
    </fieldset>
  )
}
