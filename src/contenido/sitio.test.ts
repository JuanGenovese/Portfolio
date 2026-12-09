import { describe, expect, it } from 'vitest'
import { ancla, ID } from '@/movimiento/marcas'
import { NAVEGACION, NAVEGACION_MOVIL } from './sitio'

describe('navegación', () => {
  it('cada link apunta a un id de la página', () => {
    const anclas: string[] = Object.values(ID).map(ancla)
    for (const { href } of [...NAVEGACION, ...NAVEGACION_MOVIL]) expect(anclas).toContain(href)
  })
})
