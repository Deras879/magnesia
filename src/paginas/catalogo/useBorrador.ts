import { useEffect, useState } from 'react'

/**
 * Lo que se está escribiendo o arrastrando. Se ve al momento y se envía tras una pausa corta, para no
 * cambiar la dirección en cada tecla. Si `valor` cambia por otro lado, como al volver atrás, manda `valor`.
 */
export function useBorrador<T extends string | number>(valor: T, enviar: (nuevo: T) => void, limpiar = (v: T) => v) {
  const [borrador, setBorrador] = useState(valor)
  const [visto, setVisto] = useState(valor)
  const [enviado, setEnviado] = useState(valor)

  if (valor !== visto) {
    setVisto(valor)
    if (valor !== enviado) {
      setEnviado(valor)
      setBorrador(valor)
    }
  }

  const limpio = limpiar(borrador)
  useEffect(() => {
    if (limpio === valor) return
    const espera = setTimeout(() => {
      setEnviado(limpio)
      enviar(limpio)
    }, 150)
    return () => clearTimeout(espera)
  }, [limpio, valor, enviar])

  return [borrador, setBorrador] as const
}
