import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONSULTA, vigilarElEntorno } from './entorno'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('vigilarElEntorno', () => {
  it('avisa cuando cambia el tamaño y cuando cambia la preferencia de movimiento', () => {
    const consulta = new EventTarget()
    const pedidas: string[] = []
    vi.stubGlobal('matchMedia', (texto: string) => {
      pedidas.push(texto)
      return consulta
    })
    const alCambiar = vi.fn()

    const dejarDeVigilar = vigilarElEntorno(alCambiar)
    expect(pedidas).toEqual([CONSULTA.menosMovimiento])

    window.dispatchEvent(new Event('resize'))
    consulta.dispatchEvent(new Event('change'))
    expect(alCambiar).toHaveBeenCalledTimes(2)

    dejarDeVigilar()
    window.dispatchEvent(new Event('resize'))
    consulta.dispatchEvent(new Event('change'))
    expect(alCambiar).toHaveBeenCalledTimes(2)
  })
})
