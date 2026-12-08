/**
 * The one place that decides who moves the page's scroll. The page has three scroll-driven
 * scenes, in this order from the top:
 *
 *   'inicio'    the hero folds into the featured project (transicionAlProyecto.ts);
 *   'proyectos' the featured project's tabs, and the way out to the next view
 *               (pestanasConScroll.ts, salidaDeProyectos.ts);
 *   'contacto'  the contact card grows to the whole screen (escenaContacto.ts).
 *
 * While a scene plays it owns the scroll: the user's scrolling is held back and no other
 * scene can take it until it lets go, so two scenes never fight over the scroll. Every scene
 * asks here before it plays (`tomarElScroll`, `desplazarHasta`) and, on each scroll, whether
 * that scroll is someone else's (`elScrollEsDeOtra`) or a link scrolling past
 * (`hayNavegacion`): then it only follows along.
 *
 * The wheel and the scroll keys are read before the page moves (`atenderPedidos`): a scroll
 * that is a scene's to play never moves the page by itself, so no frame shows the page past
 * where the scene takes it. The scroll event stays as the fallback for the rest (the
 * scrollbar, touch, Home and End).
 */

import { suave } from './curvas'
import { ATRIBUTO_DE_TRANSICION } from './marcas'

export type Escena = 'inicio' | 'proyectos' | 'contacto'

/** A hold on the scroll: let go at once, or once the wheel has calmed down. */
export interface Retencion {
  soltar: () => void
  soltarAlCalmarse: (alSoltar?: () => void) => void
}

/** The scene that owns the scroll right now, and how to stop what it is doing. */
let duena: { escena: Escena; detener: () => void } | null = null

/** The scene that owns the scroll right now, if any. */
export const duenaDelScroll = () => duena?.escena ?? null

/** Some other scene owns the scroll: what moves it now is not the user. */
export const elScrollEsDeOtra = (escena: Escena) => duena !== null && duena.escena !== escena

/** Keys that scroll the page. */
const TECLAS_DE_SCROLL = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'])

/**
 * `escena` takes the scroll: the user's scrolling (wheel, touch and scroll keys) is held back
 * so the scene never stays halfway. Returns null if another scene owns it. `soltar()` lets go
 * at once; `soltarAlCalmarse()` waits until the wheel has been quiet for a moment, so a
 * trackpad's leftover momentum after a swipe does not carry on into the next scene.
 */
export function tomarElScroll(escena: Escena): Retencion | null {
  if (duena) return null
  let ultimaRueda = 0
  let espera = 0
  let suelto = false

  const retener = (evento: Event) => {
    if (evento instanceof KeyboardEvent && !TECLAS_DE_SCROLL.has(evento.key)) return
    if (evento.type === 'wheel') ultimaRueda = performance.now()
    evento.preventDefault()
  }
  window.addEventListener('wheel', retener, { passive: false })
  window.addEventListener('touchmove', retener, { passive: false })
  window.addEventListener('keydown', retener)

  const soltar = () => {
    if (suelto) return
    suelto = true
    clearTimeout(espera)
    window.removeEventListener('wheel', retener)
    window.removeEventListener('touchmove', retener)
    window.removeEventListener('keydown', retener)
    if (duena === propia) duena = null
  }
  const propia = { escena, detener: soltar }
  duena = propia

  const soltarAlCalmarse = (alSoltar?: () => void) => {
    if (suelto) return
    if (performance.now() - ultimaRueda < 150) {
      espera = window.setTimeout(() => soltarAlCalmarse(alSoltar), 50)
      return
    }
    soltar()
    alSoltar?.()
  }

  return { soltar, soltarAlCalmarse }
}

/**
 * `escena` scrolls the page by itself to `hasta`, easing in and out, so it plays to its end.
 * It owns the scroll meanwhile, and until the wheel calms down after. It takes `duracion` ms
 * for a whole `recorrido` px; a shorter way takes its share of the time, never under 30%.
 * `alLlegar` runs when the scroll arrives. Returns false (and does nothing) if another scene
 * owns the scroll.
 */
export function desplazarHasta(
  escena: Escena,
  hasta: number,
  { duracion, recorrido, alLlegar }: { duracion: number; recorrido: number; alLlegar?: () => void },
) {
  const retencion = tomarElScroll(escena)
  if (!retencion) return false
  const desde = window.scrollY
  const parte = recorrido > 0 ? Math.abs(hasta - desde) / recorrido : 1
  const tiempo = duracion * Math.min(1, Math.max(0.3, parte))
  const inicio = performance.now()
  let cuadro = 0

  const avanzar = (ahora: number) => {
    const t = Math.min(1, (ahora - inicio) / tiempo)
    window.scrollTo({ top: desde + (hasta - desde) * suave(t), behavior: 'instant' })
    if (t < 1) {
      cuadro = requestAnimationFrame(avanzar)
      return
    }
    alLlegar?.()
    // The scroll events of this last step are still on their way, and the other scenes read
    // them a frame later: they must still see them as this scene's, not as the user's (a
    // last 1px step would turn the next tab). So it lets go two frames from now.
    cuadro = requestAnimationFrame(() => {
      cuadro = requestAnimationFrame(() => retencion.soltarAlCalmarse())
    })
  }
  cuadro = requestAnimationFrame(avanzar)

  // Stopping it also stops the scroll on its way.
  if (duena) {
    duena.detener = () => {
      cancelAnimationFrame(cuadro)
      retencion.soltar()
    }
  }
  return true
}

/** Stops whatever `escena` is doing with the scroll, if it owns it, and lets go (unmounting). */
export function soltarElScroll(escena: Escena) {
  if (duena?.escena === escena) duena.detener()
}

/** Whether a link inside the page is scrolling to its target right now. */
let navegando = false
let vigias = 0
let dejarDeVigilar: (() => void) | null = null

/**
 * A link inside the page (the header's, say) scrolls smoothly to its target: on the way the
 * scenes must only follow along, not take over the scroll.
 */
export function hayNavegacion() {
  return navegando
}

/**
 * Watches the clicks on links inside the page; the navigation lasts until the scroll ends
 * (`scrollend`, or a quiet moment where the browser has no such event). Shared: returns a
 * function to stop watching (the last one stops it).
 */
export function vigilarNavegacion() {
  if (vigias++ === 0) {
    const conScrollend = 'onscrollend' in window
    let espera = 0
    const terminarEn = (ms: number) => {
      clearTimeout(espera)
      espera = window.setTimeout(() => (navegando = false), ms)
    }
    const alHacerClic = (evento: MouseEvent) => {
      const link = (evento.target as Element | null)?.closest?.('a[href^="#"]')
      // The "Ver el proyecto" button plays the transition itself (data-transicion).
      if (!link || link.hasAttribute(ATRIBUTO_DE_TRANSICION)) return
      navegando = true
      // Already there (no scroll at all): it ends soon anyway.
      terminarEn(600)
    }
    // A safety net only where scrollend exists; otherwise, the quiet moment is the end.
    const alDesplazar = () => {
      if (navegando) terminarEn(conScrollend ? 1500 : 400)
    }
    const alTerminar = () => {
      clearTimeout(espera)
      navegando = false
    }
    document.addEventListener('click', alHacerClic, true)
    window.addEventListener('scroll', alDesplazar, { passive: true })
    window.addEventListener('scrollend', alTerminar)
    dejarDeVigilar = () => {
      alTerminar()
      document.removeEventListener('click', alHacerClic, true)
      window.removeEventListener('scroll', alDesplazar)
      window.removeEventListener('scrollend', alTerminar)
    }
  }
  return () => {
    if (--vigias === 0) dejarDeVigilar?.()
  }
}

/**
 * A scene's answer to a scroll of `delta` px (negative: up) asked from `scroll` by the wheel
 * or a key, before the page moves: true if it is its to play and it started playing.
 */
export type AlPedirScroll = (scroll: number, delta: number) => boolean

/** The scenes from the top of the page down. */
const ORDEN: readonly Escena[] = ['inicio', 'proyectos', 'contacto']

const atentas = new Map<Escena, AlPedirScroll>()

/** Px a wheel turn asks to scroll (negative: up), whatever unit it comes in. */
export function pixelesDeRueda(evento: WheelEvent) {
  if (evento.deltaMode === 1) return evento.deltaY * 40
  if (evento.deltaMode === 2) return evento.deltaY * window.innerHeight
  return evento.deltaY
}

/**
 * Px a key asks to scroll, as the browser would (an arrow 40px, a page most of the window).
 * 0 for the rest: Home and End jump past every scene, as a link does, and only follow along.
 */
export function pixelesDeTecla(evento: KeyboardEvent) {
  const pagina = Math.round(window.innerHeight * 0.875)
  if (evento.key === ' ') return evento.shiftKey ? -pagina : pagina
  if (evento.shiftKey) return 0
  if (evento.key === 'ArrowDown') return 40
  if (evento.key === 'ArrowUp') return -40
  if (evento.key === 'PageDown') return pagina
  if (evento.key === 'PageUp') return -pagina
  return 0
}

/** A box inside the page with its own scroll takes it first, while it has room that way. */
function seDesplazaPorDentro(objetivo: EventTarget | null, delta: number) {
  let nodo = objetivo instanceof Element ? objetivo : null
  while (nodo && nodo !== document.body && nodo !== document.documentElement) {
    const { overflowY } = getComputedStyle(nodo)
    if (overflowY === 'auto' || overflowY === 'scroll') {
      const queda =
        delta > 0 ? nodo.scrollHeight - nodo.clientHeight - nodo.scrollTop : nodo.scrollTop
      if (queda > 1) return true
    }
    nodo = nodo.parentElement
  }
  return false
}

/** Where the focus takes the key itself: typing, a list, a slider; and space presses buttons. */
const USAN_LAS_TECLAS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="listbox"], [role="menu"], [role="radiogroup"], [role="slider"], [role="spinbutton"]'
const USAN_EL_ESPACIO =
  'button, summary, [role="button"], [role="checkbox"], [role="switch"], [role="tab"]'

function usaLaTecla(objetivo: EventTarget | null, tecla: string) {
  if (!(objetivo instanceof Element)) return false
  if (objetivo.closest(USAN_LAS_TECLAS)) return true
  return tecla === ' ' && !!objetivo.closest(USAN_EL_ESPACIO)
}

/**
 * Asks the scenes whether a scroll of `delta` px is theirs: true if one took it. The nearest
 * one the way it goes asks first: a long scroll (a page up, say) can reach into two scenes,
 * and the one it starts in plays.
 */
function preguntar(objetivo: EventTarget | null, delta: number) {
  if (!delta || seDesplazaPorDentro(objetivo, delta)) return false
  const orden = delta > 0 ? ORDEN : [...ORDEN].reverse()
  return orden.some((escena) => atentas.get(escena)?.(window.scrollY, delta) ?? false)
}

const alGirarLaRueda = (evento: WheelEvent) => {
  // A scene playing holds the wheel back already (tomarElScroll). A link scrolling past is
  // only followed along. A pinch (ctrl) zooms, and a turn the browser does not let cancel can
  // only be followed (the scroll event does).
  if (duena || navegando || evento.ctrlKey || !evento.cancelable) return
  if (Math.abs(evento.deltaX) > Math.abs(evento.deltaY)) return
  if (preguntar(evento.target, pixelesDeRueda(evento))) evento.preventDefault()
}

const alApretarTecla = (evento: KeyboardEvent) => {
  // Same as the wheel; with alt, ctrl or meta the key is a shortcut, not a scroll.
  if (duena || navegando || evento.defaultPrevented) return
  if (evento.altKey || evento.ctrlKey || evento.metaKey) return
  if (usaLaTecla(evento.target, evento.key)) return
  if (preguntar(evento.target, pixelesDeTecla(evento))) evento.preventDefault()
}

/**
 * `escena` hears every scroll the wheel or a key asks for, before the page moves (`alPedir`).
 * Shared: one pair of listeners for all the scenes; returns a function to stop hearing (the
 * last one removes them).
 */
export function atenderPedidos(escena: Escena, alPedir: AlPedirScroll) {
  if (atentas.size === 0) {
    // Not passive: it must be able to keep the page from scrolling.
    window.addEventListener('wheel', alGirarLaRueda, { passive: false })
    window.addEventListener('keydown', alApretarTecla)
  }
  atentas.set(escena, alPedir)
  return () => {
    if (atentas.get(escena) === alPedir) atentas.delete(escena)
    if (atentas.size === 0) {
      window.removeEventListener('wheel', alGirarLaRueda)
      window.removeEventListener('keydown', alApretarTecla)
    }
  }
}
