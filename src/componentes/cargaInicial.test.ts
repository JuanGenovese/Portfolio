import { describe, expect, it } from 'vitest'
import { avanceDeCarga } from './cargaInicial'

describe('avanceDeCarga', () => {
  it('acelera, sigue a velocidad constante y frena, sin saltos', () => {
    expect(avanceDeCarga(0)).toBe(0)
    expect(avanceDeCarga(1)).toBe(1)
    expect(avanceDeCarga(0.5)).toBeCloseTo(0.5)
    // Slow start and slow end: the first and last tenth cover less than a tenth.
    expect(avanceDeCarga(0.1)).toBeLessThan(0.1)
    expect(1 - avanceDeCarga(0.9)).toBeLessThan(0.1)
    // Constant speed in the middle: equal steps cover equal distances.
    const paso = (t: number) => avanceDeCarga(t + 0.1) - avanceDeCarga(t)
    expect(paso(0.3)).toBeCloseTo(paso(0.5))
    // Always moving forward.
    for (let t = 0; t < 1; t += 0.01) {
      expect(avanceDeCarga(t + 0.01)).toBeGreaterThanOrEqual(avanceDeCarga(t))
    }
  })
})
