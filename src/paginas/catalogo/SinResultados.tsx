import { useState } from 'react'
import { Vacio } from '../../componentes/Vacio'
import { productos } from '../../productos'
import estilos from './Catalogo.module.css'
import { buscar, sinFiltros, type Filtros, type Puesto } from './filtros'

type Props = {
  filtros: Filtros
  puestos: readonly Puesto[]
  /** Si había tarjetas a la vista, espera a que se vayan. Al llegar a la página ya vacía, no. */
  trasLista: boolean
  alCambiar: (filtros: Filtros) => void
}

/** Dice por qué no hay nada y ofrece quitar justo lo que estorba. */
export function SinResultados({ filtros, puestos, trasLista, alCambiar }: Props) {
  // Cuenta cómo apareció: seguir escribiendo con el aviso puesto no lo hace entrar otra vez.
  const [espera] = useState(trasLista)
  const soloTexto = puestos.length === 1 && filtros.texto !== ''
  // Con un solo filtro, quitarlo es lo mismo que ver todo.
  const salidas =
    puestos.length === 1
      ? []
      : puestos.map((puesto) => ({ ...puesto, hay: buscar(puesto.sin).length })).filter(({ hay }) => hay > 0)
  return (
    <div className={estilos.vacio} data-espera={espera || undefined}>
      <Vacio
        titulo={
          soloTexto
            ? `No encontramos «${filtros.texto}»`
            : puestos.length === 1
              ? 'Nada cumple ese filtro'
              : 'Nada cumple todo eso'
        }
        acciones={
          <>
            {salidas.map(({ clave, nombre, sin, hay }) => (
              <button key={clave} type="button" className="boton boton--claro" onClick={() => alCambiar(sin)}>
                <span className={estilos.salida}>
                  Quitar {clave === 'precio' ? 'el precio' : nombre} ({hay} {hay === 1 ? 'producto' : 'productos'})
                </span>
              </button>
            ))}
            <button type="button" className="boton" onClick={() => alCambiar({ ...sinFiltros, orden: filtros.orden })}>
              Ver los {productos.length} productos
            </button>
          </>
        }
      >
        {soloTexto
          ? 'Buscamos en el nombre, la marca y la categoría. Prueba con una sola palabra, como «barra», «goma» o «Tarugo».'
          : salidas.length > 0
            ? 'Quita uno de estos filtros y volverá a haber productos.'
            : 'Quita los filtros para ver otra vez toda la tienda.'}
      </Vacio>
    </div>
  )
}
