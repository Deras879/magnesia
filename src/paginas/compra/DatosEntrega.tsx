import { useId, useState } from 'react'
import { Alerta } from './Alerta'
import estilos from './Compra.module.css'
import { campos, type CampoId, type Entrega } from './entrega'

type Props = {
  entrega: Entrega
  errores: Partial<Record<CampoId, string>>
  /** Se ha intentado pagar: enseña todos los errores, también los de campos sin tocar. */
  revisar: boolean
  bloqueada: boolean
  alCambiar: (entrega: Entrega) => void
}

export function DatosEntrega({ entrega, errores, revisar, bloqueada, alCambiar }: Props) {
  const base = useId()
  // Un campo se revisa al salir de él, no mientras se escribe por primera vez.
  const [revisados, setRevisados] = useState<readonly CampoId[]>([])
  return (
    <section className={estilos.apartado} aria-labelledby={`${base}titulo`}>
      <div className={estilos.cuerpo}>
        <h2 id={`${base}titulo`}>Entrega</h2>
        <p>
          Hacen falta todos los datos, y puedes inventártelos. No salen de tu navegador, y se borran al recargar la
          página o al terminar el pedido.
        </p>
        <div className={estilos.campos}>
          {campos.map(({ id, etiqueta, ayuda, atributos }) => {
            const error = revisar || revisados.includes(id) ? errores[id] : undefined
            const idNota = `${base}${id}-nota`
            return (
              <div key={id} className={estilos.campo} data-campo={id}>
                <label htmlFor={base + id}>{etiqueta}</label>
                <input
                  type="text"
                  {...atributos}
                  id={base + id}
                  name={id}
                  maxLength={120}
                  required
                  readOnly={bloqueada}
                  aria-invalid={error !== undefined}
                  aria-describedby={error || ayuda ? idNota : undefined}
                  value={entrega[id]}
                  onChange={(e) => alCambiar({ ...entrega, [id]: e.target.value })}
                  onBlur={() => entrega[id].trim() && !revisados.includes(id) && setRevisados([...revisados, id])}
                />
                {/* Su línea está siempre: al salir de un campo no se mueve el botón que se iba a pulsar. */}
                <p id={idNota} className={error ? estilos.error : estilos.menor}>
                  {error && <Alerta />} {error ?? ayuda}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
