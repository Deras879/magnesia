import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { BarraCargada } from '../../componentes/BarraCargada'
import { SACUDIDA } from '../../estilos/movimiento'
import { almacenCarrito, useCarrito, vaciarCarrito } from '../../tienda/carrito'
import { formatearPeso, formatearPrecio } from '../../tienda/formato'
import { rutas } from '../../tienda/rutas'
import { useTitulo } from '../../tienda/useTitulo'
import { Alerta } from './Alerta'
import estilos from './Compra.module.css'
import { DatosEntrega } from './DatosEntrega'
import { campos, guardarBorrador, leerBorrador, olvidarBorrador, revisarEntrega, type Entrega } from './entrega'
import { pesoDe, useEnvio } from './envio'
import { Opciones } from './Opciones'
import { cobrar, type Prueba } from './pago'
import { almacenPedido, crearPedido, lineasDePedido, totalConEnvio } from './pedido'
import { Resumen } from './Resumen'

const pruebas: readonly { id: Prueba; nombre: string; detalle: string }[] = [
  { id: 'aceptado', nombre: 'Pago aceptado', detalle: 'El pedido sigue adelante' },
  { id: 'rechazado', nombre: 'Pago rechazado', detalle: 'Como si el banco dijera que no' },
]

const avisos = {
  rechazado: {
    titulo: 'El pago se ha rechazado',
    texto:
      'No se ha hecho ningún pedido. Tus datos y tu carrito siguen aquí: elige «Pago aceptado» y vuelve a pagar.',
  },
  fallo: {
    titulo: 'No se ha podido comprobar el pago',
    texto: 'No se ha hecho ningún pedido. Tus datos y tu carrito siguen aquí: vuelve a pagar.',
  },
  cambiado: {
    titulo: 'Tu carrito ha cambiado mientras pagabas',
    texto: 'No se ha hecho ningún pedido. Revisa el total nuevo y vuelve a pagar.',
  },
  'sin-envio': {
    titulo: 'Falta el precio del envío',
    texto: 'Sin él no hay total. Vuelve a calcularlo en el apartado de envío.',
  },
}

export function Compra() {
  useTitulo('Compra')
  const navegar = useNavigate()
  const quieto = useReducedMotion()
  const { lineas: enCarrito } = useCarrito()
  const lineas = lineasDePedido(enCarrito)
  const pesoKg = pesoDe(enCarrito)
  const { opciones, fallo, reintentar } = useEnvio(pesoKg)

  const [entrega, setEntrega] = useState(() => leerBorrador().entrega)
  const [envioId, setEnvioId] = useState(() => leerBorrador().envioId)
  const [prueba, setPrueba] = useState(() => leerBorrador().prueba)
  const [revisar, setRevisar] = useState(false)
  const [fase, setFase] = useState<'listo' | 'pagando' | 'hecho'>('listo')
  const [aviso, setAviso] = useState<keyof typeof avisos>()
  const cajaAviso = useRef<HTMLDivElement>(null)

  // Una referencia y no el estado: el segundo clic puede llegar antes de que React vuelva a pintar.
  const ocupado = useRef(false)
  const abierta = useRef(true)
  useEffect(() => {
    abierta.current = true
    return () => {
      abierta.current = false
    }
  }, [])

  useEffect(() => {
    if (aviso) cajaAviso.current?.scrollIntoView({ block: 'nearest' })
  }, [aviso])

  if (lineas.length === 0 && fase !== 'hecho') return <Navigate to={rutas.carrito} replace />

  const envio = opciones?.find(({ id }) => id === envioId) ?? opciones?.[0]
  const errores = revisarEntrega(entrega)
  const pagando = fase !== 'listo'

  function sacudir(elemento: Element | null) {
    if (elemento && !quieto) animate(elemento, { x: SACUDIDA.x }, SACUDIDA.transition)
  }

  function escribir(nueva: Entrega) {
    setEntrega(nueva)
    guardarBorrador({ entrega: nueva })
  }

  function elegirEnvio(id: string) {
    if (pagando) return
    setEnvioId(id)
    guardarBorrador({ envioId: id })
  }

  function elegirPrueba(id: Prueba) {
    if (pagando) return
    setPrueba(id)
    guardarBorrador({ prueba: id })
  }

  async function pagar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (ocupado.current) return
    const formulario = evento.currentTarget
    setAviso(undefined)

    const primero = campos.find(({ id }) => errores[id])
    if (primero) {
      setRevisar(true)
      const campo = formulario.elements.namedItem(primero.id) as HTMLInputElement
      campo.focus()
      sacudir(campo.parentElement)
      return
    }
    if (!envio) return setAviso('sin-envio')

    ocupado.current = true
    setFase('pagando')
    const cobrado = JSON.stringify(almacenCarrito.leer())
    const pago = await cobrar(totalConEnvio(lineas, envio), prueba).catch(() => undefined)
    // Quien se va a mitad no compra: al volver, su carrito sigue como lo dejó.
    if (!abierta.current) return

    let problema: keyof typeof avisos | undefined
    if (!pago) problema = 'fallo'
    else if (!pago.aceptado) problema = 'rechazado'
    // Desde otra pestaña se puede cambiar el carrito, o incluso comprarlo.
    else if (JSON.stringify(almacenCarrito.leer()) !== cobrado) problema = 'cambiado'
    if (problema) {
      ocupado.current = false
      setFase('listo')
      setAviso(problema)
      sacudir(formulario.querySelector('[type=submit]'))
      return
    }

    almacenPedido.guardar(crearPedido(lineas, envio))
    olvidarBorrador()
    setFase('hecho')
    // El carrito se vacía ya en la confirmación: con él vacío, esta página llevaría de vuelta al carrito.
    await navegar(rutas.pedido, { replace: true })
    vaciarCarrito()
  }

  return (
    <div className={`contenido ${estilos.pagina}`}>
      <h1>Compra</h1>
      <p className={estilos.simulada}>
        <strong>Esta compra es una simulación.</strong> No se cobra ni se envía nada, y no te pediremos ninguna tarjeta.
      </p>
      <form noValidate className={estilos.columnas} onSubmit={(evento) => void pagar(evento)}>
        <div className={estilos.pasos}>
          <DatosEntrega
            entrega={entrega}
            errores={errores}
            revisar={revisar}
            bloqueada={pagando}
            alCambiar={escribir}
          />

          <Opciones
            titulo="Envío"
            opciones={(opciones ?? []).map((opcion) => ({ ...opcion, dato: formatearPrecio(opcion.precio) }))}
            elegida={envio?.id}
            alElegir={elegirEnvio}
          >
            <BarraCargada lineas={enCarrito} />
            <p>
              Tu pedido pesa <strong>{formatearPeso(pesoKg)}</strong>. Cuanto más pesa, más cuesta enviarlo.
            </p>
            {!opciones && (
              <div role="status" className={estilos.sinOpciones}>
                <p>{fallo ? 'No hemos podido calcular el envío.' : 'Calculando el envío…'}</p>
                {fallo && (
                  <button type="button" className="boton boton--claro" onClick={reintentar}>
                    Volver a calcularlo
                  </button>
                )}
              </div>
            )}
          </Opciones>

          <Opciones
            titulo="Pago simulado"
            opciones={pruebas}
            elegida={prueba}
            alElegir={elegirPrueba}
          >
            <p>Elige cómo quieres que acabe, para ver los dos caminos.</p>
          </Opciones>
        </div>

        <section aria-labelledby="tu-pedido" className={estilos.lado} data-largo={lineas.length > 4 || undefined}>
          <h2 id="tu-pedido">Tu pedido</h2>
          <Resumen lineas={lineas} envio={envio} />
          <div className={estilos.pago}>
            <button type="submit" className={`boton ${estilos.pagar}`} aria-busy={pagando}>
              {pagando && <Disco />}
              {pagando
                ? 'Comprobando el pago…'
                : `Pagar${envio ? ` ${formatearPrecio(totalConEnvio(lineas, envio))}` : ''}`}
            </button>
            <p role="status" className="solo-lector">
              {pagando && 'Comprobando el pago…'}
            </p>
            <div role="alert">
              {aviso && (
                <div ref={cajaAviso} className={estilos.aviso}>
                  <Alerta />
                  <p>
                    <strong>{avisos[aviso].titulo}.</strong> {avisos[aviso].texto}
                  </p>
                </div>
              )}
            </div>
            <p className={estilos.menor}>Al pulsarlo no se cobra nada: el pago es simulado.</p>
          </div>
        </section>
      </form>
    </div>
  )
}

/** Un disco que gira mientras se espera. */
const Disco = () => (
  <svg className={estilos.disco} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
    <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="5" strokeDasharray="8.6 5" />
  </svg>
)
