import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  desplazarHasta,
  duenaDelScroll,
  elScrollEsDeOtra,
  soltarElScroll,
  tomarElScroll,
} from './directorDeScroll'

/** Whether a wheel turn would scroll the page (not held back). */
function laRuedaMueve() {
  const rueda = new WheelEvent('wheel', { cancelable: true, deltaY: 100 })
  window.dispatchEvent(rueda)
  return !rueda.defaultPrevented
}

afterEach(() => {
  for (const escena of ['inicio', 'proyectos', 'contacto'] as const) soltarElScroll(escena)
})

describe('tomarElScroll', () => {
  it('una sola escena es dueña del scroll a la vez', () => {
    const retencion = tomarElScroll('inicio')
    expect(retencion).not.toBeNull()
    expect(duenaDelScroll()).toBe('inicio')
    expect(elScrollEsDeOtra('proyectos')).toBe(true)
    expect(elScrollEsDeOtra('inicio')).toBe(false)
    expect(tomarElScroll('proyectos')).toBeNull()

    retencion!.soltar()
    expect(duenaDelScroll()).toBeNull()
    expect(tomarElScroll('proyectos')).not.toBeNull()
  })

  it('mientras la tiene, la rueda no mueve la página; al soltar, sí', () => {
    const retencion = tomarElScroll('contacto')!
    expect(laRuedaMueve()).toBe(false)
    retencion.soltar()
    expect(laRuedaMueve()).toBe(true)
  })

  it('soltarElScroll solo suelta a la escena que es dueña', () => {
    tomarElScroll('inicio')
    soltarElScroll('contacto')
    expect(duenaDelScroll()).toBe('inicio')
    soltarElScroll('inicio')
    expect(duenaDelScroll()).toBeNull()
  })
})

describe('desplazarHasta', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'performance',
        'setTimeout',
        'clearTimeout',
      ],
    })
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  })
  afterEach(() => vi.useRealTimers())

  it('lleva el scroll hasta el destino, avisa al llegar y después suelta', () => {
    const alLlegar = vi.fn()
    expect(desplazarHasta('inicio', 1000, { duracion: 500, recorrido: 1000, alLlegar })).toBe(true)
    expect(duenaDelScroll()).toBe('inicio')

    vi.advanceTimersByTime(600)
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'instant' })
    expect(alLlegar).toHaveBeenCalledOnce()
    expect(duenaDelScroll()).toBeNull()
  })

  it('sigue siendo dueña un par de cuadros después de llegar', () => {
    const alLlegar = vi.fn()
    desplazarHasta('inicio', 1000, { duracion: 500, recorrido: 1000, alLlegar })
    // Frame by frame until it arrives.
    while (!alLlegar.mock.calls.length) vi.advanceTimersToNextFrame()
    // The scroll events of that last step reach the other scenes a frame later.
    vi.advanceTimersToNextFrame()
    expect(elScrollEsDeOtra('proyectos')).toBe(true)
    vi.advanceTimersToNextFrame()
    expect(duenaDelScroll()).toBeNull()
  })

  it('no arranca si otra escena tiene el scroll', () => {
    tomarElScroll('proyectos')
    expect(desplazarHasta('contacto', 500, { duracion: 500, recorrido: 1000 })).toBe(false)
    expect(duenaDelScroll()).toBe('proyectos')
  })

  it('al detenerla corta el desplazamiento y suelta el scroll', () => {
    const alLlegar = vi.fn()
    desplazarHasta('contacto', 1000, { duracion: 500, recorrido: 1000, alLlegar })
    vi.advanceTimersByTime(100)
    soltarElScroll('contacto')
    const llamadas = vi.mocked(window.scrollTo).mock.calls.length

    vi.advanceTimersByTime(600)
    expect(vi.mocked(window.scrollTo).mock.calls).toHaveLength(llamadas)
    expect(alLlegar).not.toHaveBeenCalled()
    expect(duenaDelScroll()).toBeNull()
  })
})
