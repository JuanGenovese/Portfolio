import { describe, expect, it } from 'vitest'
import { leerGesto } from './pestanasConScroll'

// Four projects pinned from 1000px, one every 500px: the last one sits at 2500px and the
// next view lands at 3500px.
const base: Omit<Parameters<typeof leerGesto>[0], 'scroll' | 'anterior'> = {
  inicio: 1000,
  paso: 500,
  ultimo: 3,
  activo: 1,
  llegada: 3500,
  navegando: false,
}
const gesto = (anterior: number, scroll: number, cambios: Partial<typeof base> = {}) =>
  leerGesto({ ...base, anterior, scroll, ...cambios })

describe('leerGesto', () => {
  it('dentro del tramo fijo, un scroll pide el proyecto de al lado', () => {
    expect(gesto(1500, 1520)).toEqual({ tipo: 'cambiar', indice: 2 })
    expect(gesto(1500, 1480)).toEqual({ tipo: 'cambiar', indice: 0 })
  })

  it('menos de 1px de movimiento no es un scroll', () => {
    expect(gesto(1500, 1500.5)).toEqual({ tipo: 'nada' })
  })

  it('no pide más allá del primero ni del último proyecto', () => {
    expect(gesto(1001, 1000, { activo: 0 })).toEqual({ tipo: 'nada' })
    expect(gesto(2500, 2501, { activo: 3 })).toEqual({ tipo: 'nada' })
  })

  it('recién llegado de afuera del tramo no cambia de proyecto', () => {
    expect(gesto(900, 1100)).toEqual({ tipo: 'nada' })
  })

  it('fuera del tramo las pestañas solo acompañan', () => {
    expect(gesto(500, 400)).toEqual({ tipo: 'mostrar', indice: 0 })
    expect(gesto(3600, 3700)).toEqual({ tipo: 'mostrar', indice: 3 })
  })

  it('entre el último proyecto y la vista siguiente, sale o vuelve según el sentido', () => {
    expect(gesto(2500, 2600)).toEqual({ tipo: 'salir' })
    expect(gesto(3400, 3300)).toEqual({ tipo: 'volver' })
    expect(gesto(3000, 3000)).toEqual({ tipo: 'nada' })
  })

  it('sin vista siguiente, pasar el último proyecto solo acompaña', () => {
    expect(gesto(2500, 2600, { llegada: null })).toEqual({ tipo: 'mostrar', indice: 3 })
  })

  it('mientras pasa un enlace, las pestañas siguen el scroll sin retener', () => {
    expect(gesto(1000, 1800, { navegando: true })).toEqual({ tipo: 'mostrar', indice: 2 })
    expect(gesto(2400, 3000, { navegando: true })).toEqual({ tipo: 'mostrar', indice: 3 })
  })
})
