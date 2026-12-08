import { describe, expect, it } from 'vitest'
import {
  acotar,
  avanceEn,
  dentroDelTramo,
  entraEnElTramo,
  escalonado,
  indiceEn,
  renglones,
  tramo,
  vaHaciaElFinal,
} from './calculos'

describe('acotar', () => {
  it('deja el valor entre los límites', () => {
    expect(acotar(-0.2)).toBe(0)
    expect(acotar(0.4)).toBe(0.4)
    expect(acotar(1.3)).toBe(1)
    expect(acotar(7, 0, 3)).toBe(3)
  })
})

describe('tramo', () => {
  it('va de 0 a 1 dentro del tramo y se queda en los extremos fuera de él', () => {
    expect(tramo(0.1, [0.2, 0.6])).toBe(0)
    expect(tramo(0.4, [0.2, 0.6])).toBeCloseTo(0.5)
    expect(tramo(0.9, [0.2, 0.6])).toBe(1)
  })
})

describe('avanceEn', () => {
  it('mide cuánto del recorrido se scrolleó, de 0 a 1', () => {
    expect(avanceEn(-50, 400)).toBe(0)
    expect(avanceEn(100, 400)).toBe(0.25)
    expect(avanceEn(900, 400)).toBe(1)
  })

  it('sin recorrido no avanza', () => {
    expect(avanceEn(100, 0)).toBe(0)
  })
})

describe('vaHaciaElFinal', () => {
  it('sigue para donde iba el scroll', () => {
    expect(vaHaciaElFinal(0.2, 120, 100)).toBe(true)
    expect(vaHaciaElFinal(0.8, 100, 120)).toBe(false)
  })

  it('quieto (una recarga a mitad de camino) va al extremo más cercano', () => {
    expect(vaHaciaElFinal(0.49, 100, 100)).toBe(false)
    expect(vaHaciaElFinal(0.5, 100, 100)).toBe(true)
  })
})

describe('indiceEn', () => {
  it('elige el lugar más cercano', () => {
    expect(indiceEn(0, 500, 3)).toBe(0)
    expect(indiceEn(249, 500, 3)).toBe(0)
    expect(indiceEn(250, 500, 3)).toBe(1)
    expect(indiceEn(1000, 500, 3)).toBe(2)
  })

  it('no se sale del primero ni del último', () => {
    expect(indiceEn(-800, 500, 3)).toBe(0)
    expect(indiceEn(5000, 500, 3)).toBe(3)
  })

  it('sin paso (todavía sin medir) queda en el primero', () => {
    expect(indiceEn(300, 0, 3)).toBe(0)
  })
})

describe('dentroDelTramo', () => {
  it('admite 1px de redondeo en cada borde', () => {
    expect(dentroDelTramo(-1, 1500)).toBe(true)
    expect(dentroDelTramo(1501, 1500)).toBe(true)
    expect(dentroDelTramo(-1.5, 1500)).toBe(false)
    expect(dentroDelTramo(1502, 1500)).toBe(false)
  })
})

describe('entraEnElTramo', () => {
  const tramo = [0, 1000] as const

  it('desde un borde, solo un giro hacia adentro entra', () => {
    expect(entraEnElTramo(0, 100, tramo)).toBe(true)
    expect(entraEnElTramo(0, -100, tramo)).toBe(false)
    expect(entraEnElTramo(1000, -100, tramo)).toBe(true)
    expect(entraEnElTramo(1000, 100, tramo)).toBe(false)
  })

  it('a 1px del borde cuenta como estar en el borde', () => {
    expect(entraEnElTramo(999, 100, tramo)).toBe(false)
    expect(entraEnElTramo(1, -100, tramo)).toBe(false)
  })

  it('desde adentro entra hacia los dos lados', () => {
    expect(entraEnElTramo(500, 10, tramo)).toBe(true)
    expect(entraEnElTramo(500, -10, tramo)).toBe(true)
  })

  it('desde afuera entra si llega, y también si lo cruza entero', () => {
    expect(entraEnElTramo(-50, 100, tramo)).toBe(true)
    expect(entraEnElTramo(-200, 100, tramo)).toBe(false)
    expect(entraEnElTramo(-100, 1500, tramo)).toBe(true)
  })
})

describe('escalonado', () => {
  it('reparte las salidas parejas entre la primera y la última', () => {
    expect([0, 1, 2, 3, 4].map((i) => escalonado(i, 5, [0.2, 0.4]))).toEqual([
      0.2,
      0.25,
      expect.closeTo(0.3),
      expect.closeTo(0.35),
      0.4,
    ])
  })

  it('una sola pieza sale en la primera', () => {
    expect(escalonado(0, 1, [0.2, 0.4])).toBe(0.2)
  })
})

describe('renglones', () => {
  it('agrupa las palabras cuyo tope está a pocos px', () => {
    expect(renglones([100, 102.4, 98.6, 140, 141, 180])).toEqual([0, 0, 0, 1, 1, 2])
  })

  it('respeta el orden de las palabras aunque vengan desordenadas', () => {
    expect(renglones([140, 100, 180, 101])).toEqual([1, 0, 2, 0])
  })

  it('un salto mayor a la tolerancia empieza otro renglón', () => {
    expect(renglones([100, 104])).toEqual([0, 0])
    expect(renglones([100, 105])).toEqual([0, 1])
    expect(renglones([100, 105], 6)).toEqual([0, 0])
  })

  it('sin palabras no hay renglones', () => {
    expect(renglones([])).toEqual([])
  })
})
