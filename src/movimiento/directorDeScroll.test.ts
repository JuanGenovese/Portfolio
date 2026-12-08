import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  atenderPedidos,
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

describe('atenderPedidos con la rueda', () => {
  const girar = (init: WheelEventInit = {}) => {
    const rueda = new WheelEvent('wheel', { cancelable: true, deltaY: 100, ...init })
    window.dispatchEvent(rueda)
    return rueda
  }

  it('si la escena toma el giro, la página no se mueve; si no, sí', () => {
    let toma = true
    const alGirar = vi.fn(() => toma)
    const dejar = atenderPedidos('inicio', alGirar)
    expect(girar().defaultPrevented).toBe(true)
    expect(alGirar).toHaveBeenLastCalledWith(window.scrollY, 100)
    toma = false
    expect(girar().defaultPrevented).toBe(false)
    dejar()
  })

  it('pasa las líneas y las páginas a px', () => {
    const alGirar = vi.fn(() => false)
    const dejar = atenderPedidos('inicio', alGirar)
    girar({ deltaY: -3, deltaMode: 1 })
    expect(alGirar).toHaveBeenLastCalledWith(window.scrollY, -120)
    girar({ deltaY: 1, deltaMode: 2 })
    expect(alGirar).toHaveBeenLastCalledWith(window.scrollY, window.innerHeight)
    dejar()
  })

  it('no pregunta mientras una escena es dueña, ni por un pellizco o un giro de costado', () => {
    const alGirar = vi.fn(() => true)
    const dejar = atenderPedidos('inicio', alGirar)
    const retencion = tomarElScroll('inicio')!
    girar()
    retencion.soltar()
    girar({ ctrlKey: true })
    girar({ deltaX: 100, deltaY: 10 })
    girar({ cancelable: false })
    expect(alGirar).not.toHaveBeenCalled()
    dejar()
  })

  it('una caja con scroll propio se lleva el giro mientras tenga lugar', () => {
    const alGirar = vi.fn(() => true)
    const dejar = atenderPedidos('inicio', alGirar)
    const caja = document.createElement('div')
    caja.style.overflowY = 'auto'
    Object.defineProperties(caja, {
      scrollHeight: { value: 500 },
      clientHeight: { value: 200 },
    })
    document.body.append(caja)
    caja.dispatchEvent(new WheelEvent('wheel', { cancelable: true, bubbles: true, deltaY: 100 }))
    expect(alGirar).not.toHaveBeenCalled()
    caja.scrollTop = 300
    caja.dispatchEvent(new WheelEvent('wheel', { cancelable: true, bubbles: true, deltaY: 100 }))
    expect(alGirar).toHaveBeenCalledOnce()
    caja.remove()
    dejar()
  })

  it('al dejar de atender, ya no pregunta', () => {
    const alGirar = vi.fn(() => true)
    atenderPedidos('inicio', alGirar)()
    expect(girar().defaultPrevented).toBe(false)
    expect(alGirar).not.toHaveBeenCalled()
  })
})

describe('atenderPedidos con el teclado', () => {
  const apretar = (key: string, init: KeyboardEventInit = {}, objetivo: EventTarget = window) => {
    const tecla = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true, ...init })
    objetivo.dispatchEvent(tecla)
    return tecla
  }
  const pagina = Math.round(window.innerHeight * 0.875)

  it('las flechas, las páginas y el espacio piden lo que movería el navegador', () => {
    const alPedir = vi.fn(() => true)
    const dejar = atenderPedidos('inicio', alPedir)
    expect(apretar('ArrowDown').defaultPrevented).toBe(true)
    expect(alPedir).toHaveBeenLastCalledWith(window.scrollY, 40)
    apretar('ArrowUp')
    expect(alPedir).toHaveBeenLastCalledWith(window.scrollY, -40)
    apretar('PageDown')
    expect(alPedir).toHaveBeenLastCalledWith(window.scrollY, pagina)
    apretar(' ', { shiftKey: true })
    expect(alPedir).toHaveBeenLastCalledWith(window.scrollY, -pagina)
    dejar()
  })

  it('Inicio, Fin, los atajos y las demás teclas no se le piden a las escenas', () => {
    const alPedir = vi.fn(() => true)
    const dejar = atenderPedidos('inicio', alPedir)
    expect(apretar('Home').defaultPrevented).toBe(false)
    apretar('End')
    apretar('a')
    apretar('ArrowDown', { ctrlKey: true })
    apretar('ArrowDown', { shiftKey: true })
    expect(alPedir).not.toHaveBeenCalled()
    dejar()
  })

  it('donde el foco usa la tecla, la tecla es suya', () => {
    const alPedir = vi.fn(() => true)
    const dejar = atenderPedidos('inicio', alPedir)
    const campo = document.createElement('input')
    const boton = document.createElement('button')
    const link = document.createElement('a')
    document.body.append(campo, boton, link)
    apretar('ArrowDown', {}, campo)
    apretar(' ', {}, boton)
    expect(alPedir).not.toHaveBeenCalled()
    // A button takes space, not the arrows; a link takes neither.
    apretar('ArrowDown', {}, boton)
    apretar(' ', {}, link)
    expect(alPedir).toHaveBeenCalledTimes(2)
    campo.remove()
    boton.remove()
    link.remove()
    dejar()
  })

  it('mientras una escena es dueña, no pregunta', () => {
    const alPedir = vi.fn(() => true)
    const dejar = atenderPedidos('inicio', alPedir)
    const retencion = tomarElScroll('proyectos')!
    expect(apretar('PageDown').defaultPrevented).toBe(true)
    retencion.soltar()
    expect(alPedir).not.toHaveBeenCalled()
    dejar()
  })
})

describe('atenderPedidos con varias escenas', () => {
  it('pregunta primero a la más cercana en la dirección del scroll', () => {
    const preguntadas: string[] = []
    const anotar = (escena: 'inicio' | 'proyectos' | 'contacto') =>
      atenderPedidos(escena, () => {
        preguntadas.push(escena)
        return false
      })
    // Registered out of order: the page's order is what counts.
    const dejar = [anotar('contacto'), anotar('inicio'), anotar('proyectos')]
    window.dispatchEvent(new WheelEvent('wheel', { cancelable: true, deltaY: 100 }))
    expect(preguntadas).toEqual(['inicio', 'proyectos', 'contacto'])
    preguntadas.length = 0
    window.dispatchEvent(new WheelEvent('wheel', { cancelable: true, deltaY: -100 }))
    expect(preguntadas).toEqual(['contacto', 'proyectos', 'inicio'])
    dejar.forEach((dejarDeAtender) => dejarDeAtender())
  })

  it('la primera que lo toma se lo queda', () => {
    const otra = vi.fn(() => true)
    const dejar = [atenderPedidos('proyectos', () => true), atenderPedidos('inicio', otra)]
    window.dispatchEvent(new WheelEvent('wheel', { cancelable: true, deltaY: -100 }))
    expect(otra).not.toHaveBeenCalled()
    dejar.forEach((dejarDeAtender) => dejarDeAtender())
  })
})
