import { describe, expect, it } from 'vitest'
import { pestanaDeTecla } from './teclasDePestanas'

describe('pestanaDeTecla', () => {
  it('las flechas pasan a la pestaña de al lado y dan la vuelta en los extremos', () => {
    expect(pestanaDeTecla('ArrowRight', 1, 4)).toBe(2)
    expect(pestanaDeTecla('ArrowRight', 3, 4)).toBe(0)
    expect(pestanaDeTecla('ArrowLeft', 2, 4)).toBe(1)
    expect(pestanaDeTecla('ArrowLeft', 0, 4)).toBe(3)
  })

  it('Inicio y Fin van a la primera y a la última', () => {
    expect(pestanaDeTecla('Home', 2, 4)).toBe(0)
    expect(pestanaDeTecla('End', 1, 4)).toBe(3)
  })

  it('cualquier otra tecla no mueve nada', () => {
    expect(pestanaDeTecla('Enter', 1, 4)).toBeUndefined()
    expect(pestanaDeTecla('ArrowDown', 1, 4)).toBeUndefined()
  })
})
