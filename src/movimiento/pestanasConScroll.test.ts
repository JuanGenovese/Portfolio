import { describe, expect, it } from 'vitest'
import { leerGesto, leerPedido } from './pestanasConScroll'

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

const rueda = (scroll: number, delta: number, cambios: Partial<typeof base> = {}) => {
  const { inicio, paso, ultimo, activo, llegada } = { ...base, ...cambios }
  return leerPedido({ scroll, delta, inicio, paso, ultimo, activo, llegada })
}

describe('leerPedido', () => {
  it('fijada, cada giro pide el proyecto de al lado, por chico o grande que sea', () => {
    expect(rueda(1500, 2)).toEqual({ tipo: 'cambiar', indice: 2 })
    expect(rueda(1500, -2)).toEqual({ tipo: 'cambiar', indice: 0 })
    expect(rueda(1500, 2000)).toEqual({ tipo: 'cambiar', indice: 2 })
  })

  it('después del último, sale a la vista siguiente; sin vista siguiente, no es suyo', () => {
    expect(rueda(2500, 100, { activo: 3 })).toEqual({ tipo: 'salir' })
    expect(rueda(2500, 100, { activo: 3, llegada: null })).toEqual({ tipo: 'nada' })
  })

  it('arriba del primero no es suyo: lo toma el inicio', () => {
    expect(rueda(1000, -100, { activo: 0 })).toEqual({ tipo: 'nada' })
  })

  it('desde la vista siguiente, un giro hacia arriba vuelve; hacia abajo, no es suyo', () => {
    expect(rueda(3500, -100, { activo: 3 })).toEqual({ tipo: 'volver' })
    expect(rueda(3500, 100, { activo: 3 })).toEqual({ tipo: 'nada' })
  })

  it('lejos del tramo no es suyo', () => {
    expect(rueda(400, 100, { activo: 0 })).toEqual({ tipo: 'nada' })
    expect(rueda(5000, -100, { activo: 3 })).toEqual({ tipo: 'nada' })
  })
})
