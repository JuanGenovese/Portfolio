/**
 * Scroll-driven tabs of the featured project (desktop where the section fits one screen,
 * motion allowed). The section stays pinned under the header; each scroll down moves to the
 * next project (left to right) and each scroll up to the previous one (right to left), one
 * at a time. A change always plays to its end: meanwhile the scroll is held back. Past the
 * last project, the next scroll down plays the way out to the next view (salidaDeProyectos),
 * and scrolling up from that view plays it back; above the first, the hero takes over.
 *
 * Layout (globals.css): the section sits in `.escena-proyectos`, which is (projects − 1) ×
 * paso px taller than it, and the section is `position: sticky` under the header. Project i
 * sits at scroll `inicio + i × paso`. Without the JS (phone, reduced motion, short window)
 * nothing is pinned and the tabs work by click.
 */

import { dentroDelTramo, entraEnElTramo, indiceEn } from './calculos'
import { copiaQuieta, soloDecorado } from './copias'
import { SE_VA } from './curvas'
import {
  CONSULTA,
  prefiereMenosMovimiento,
  rellenoSuperior,
  seCumple,
  vigilarElEntorno,
} from './entorno'
import {
  atenderPedidos,
  duenaDelScroll,
  elScrollEsDeOtra,
  hayNavegacion,
  tomarElScroll,
  vigilarNavegacion,
  type Retencion,
} from './directorDeScroll'
import { armarSalida, revelarAlAterrizar } from './salidaDeProyectos'

/** Scroll room between two projects, as a share of the window height. */
const PASO = 0.75

/** How long one change of project plays (the panels' slide), in ms. */
export const DURACION_CAMBIO = 600

/** Which way a change goes: to the next tab (right) or the previous one (left). */
export type Sentido = 'adelante' | 'atras'

/** The same room the section needs to fit one screen (ProyectosDestacados.module.css). */
export function puedeFijar() {
  return seCumple(CONSULTA.pantallaAmplia) && !prefiereMenosMovimiento()
}

/** What a scroll asks of the pinned tabs. */
export type Gesto =
  | { tipo: 'nada' }
  /** From the last project to the next view, or back from it. */
  | { tipo: 'salir' }
  | { tipo: 'volver' }
  /** The tabs only follow the scroll: no change played, no hold. */
  | { tipo: 'mostrar'; indice: number }
  /** A change to play, holding the scroll meanwhile. */
  | { tipo: 'cambiar'; indice: number }

/**
 * Reads a scroll from `anterior` to `scroll` (px) over the pinned tabs: `inicio` is where the
 * stretch starts, with a project every `paso` px up to `ultimo`; `llegada`, where the next
 * view lands (if there is one); `navegando`, whether a link of the page is scrolling past.
 */
export function leerGesto({
  scroll,
  anterior,
  inicio,
  paso,
  ultimo,
  activo,
  llegada,
  navegando,
}: {
  scroll: number
  anterior: number
  inicio: number
  paso: number
  ultimo: number
  activo: number
  llegada: number | null
  navegando: boolean
}): Gesto {
  const desplazado = scroll - inicio
  const movimiento = scroll - anterior
  const largo = ultimo * paso
  // Between the last project and the next view the page never rests: scrolling there
  // plays the way out (down) or back (up). Not while a link of the page scrolls past.
  const fin = Math.round(inicio + largo)
  if (!navegando && llegada !== null && scroll > fin + 1 && scroll < llegada - 1) {
    if (movimiento >= 1) return { tipo: 'salir' }
    if (movimiento <= -1) return { tipo: 'volver' }
    return { tipo: 'nada' }
  }
  // Outside the pinned stretch the tabs only follow along, with no change played.
  if (desplazado < -1) return { tipo: 'mostrar', indice: 0 }
  if (desplazado > largo + 1) return { tipo: 'mostrar', indice: ultimo }
  // A link scrolling past: the tabs follow the scroll, one by one, with no hold.
  if (navegando) return { tipo: 'mostrar', indice: indiceEn(desplazado, paso, ultimo) }
  // Just arrived from outside the pinned stretch: that is not a scroll to change.
  if (!dentroDelTramo(anterior - inicio, largo)) return { tipo: 'nada' }
  if (Math.abs(movimiento) < 1) return { tipo: 'nada' }
  const proximo = activo + (movimiento > 0 ? 1 : -1)
  // Up past the first project: the hero takes over.
  if (proximo < 0 || proximo > ultimo) return { tipo: 'nada' }
  return { tipo: 'cambiar', indice: proximo }
}

/**
 * Reads a scroll of `delta` px asked from `scroll` (a wheel turn or a key) over the pinned
 * tabs, before the page moves (same places as `leerGesto`). Pinned, it asks for the project
 * next to `activo`, or past the last one for the way out; from the next view, a scroll up into
 * the way asks for the way back.
 * 'nada': not theirs (above the first project the hero takes it), the page scrolls as usual.
 */
export function leerPedido({
  scroll,
  delta,
  inicio,
  paso,
  ultimo,
  activo,
  llegada,
}: {
  scroll: number
  delta: number
  inicio: number
  paso: number
  ultimo: number
  activo: number
  llegada: number | null
}): Gesto {
  const largo = ultimo * paso
  if (dentroDelTramo(scroll - inicio, largo)) {
    const proximo = activo + (delta > 0 ? 1 : -1)
    if (proximo >= 0 && proximo <= ultimo) return { tipo: 'cambiar', indice: proximo }
    return proximo > ultimo && llegada !== null ? { tipo: 'salir' } : { tipo: 'nada' }
  }
  if (llegada !== null && entraEnElTramo(scroll, delta, [Math.round(inicio + largo), llegada])) {
    return { tipo: delta > 0 ? 'salir' : 'volver' }
  }
  return { tipo: 'nada' }
}

/**
 * Pins the section inside `contenedor`. Scrolling asks for one project at a time
 * (`mostrar(indice)`); past the last one, the next scroll down plays the way out to the view
 * `siguiente` (a selector) and lands on it, and scrolling up from it plays the way back.
 *
 * The project on screen belongs to the component: the scroll only reads it (`activo()`) and
 * asks for changes, it keeps no copy of its own. `seguir(indice)` moves the scroll to a
 * project the component already showed (chosen by hand); `ocupado()` tells whether a change
 * or the way out is playing, so nothing else starts meanwhile; `desmontar()` undoes
 * everything.
 */
export function montarPestanasConScroll(
  contenedor: HTMLElement,
  {
    cantidad,
    activo,
    mostrar,
    siguiente,
  }: {
    cantidad: number
    /** The project on screen. */
    activo: () => number
    /** Shows project `indice` (nothing happens if it is already on screen). */
    mostrar: (indice: number) => void
    siguiente: string
  },
) {
  const ultimo = cantidad - 1
  let paso = 0
  let ultimoScroll = window.scrollY
  /** While something plays: this scene owns the scroll, and keeps it on `ancla`. */
  let bloqueo: { retencion: Retencion; ancla: number } | null = null
  /** The way out to the next view (or back), while it plays. */
  let salida: ReturnType<typeof armarSalida> | null = null
  let reloj = 0
  let cuadro = 0

  /** Scroll at which the section reaches the header and gets pinned. The wrapper never moves. */
  const inicio = () => contenedor.getBoundingClientRect().top + window.scrollY - rellenoSuperior()
  // Positions are rounded to whole px, so the edges of the pinned stretch allow 1px either way.
  const posicion = (indice: number) => Math.round(inicio() + indice * paso)
  const seccion = () => contenedor.firstElementChild as HTMLElement | null
  const vistaSiguiente = () => document.querySelector<HTMLElement>(siguiente)
  /** Scroll at which the next view sits under the header, as a link to it leaves it. */
  const llegada = () => {
    const vista = vistaSiguiente()
    if (!vista) return null
    // Its layout place: not the 28px its fade-in still moves it down until it shows.
    const corrimiento = new DOMMatrixReadOnly(getComputedStyle(vista).transform).m42
    const tope = vista.getBoundingClientRect().top - corrimiento
    return Math.round(tope + window.scrollY - rellenoSuperior())
  }

  const limpiar = () => {
    contenedor.style.removeProperty('--recorrido-proyectos')
    contenedor.style.removeProperty('--tope-proyectos')
    contenedor.removeAttribute('data-fijada')
    paso = 0
  }

  /**
   * Puts the scroll on `ancla` and holds it there. Only called while the scroll is free (each
   * change checks it first), so taking it never fails.
   */
  const bloquear = (ancla: number) => {
    window.scrollTo({ top: ancla, behavior: 'instant' })
    ultimoScroll = window.scrollY
    const retencion = tomarElScroll('proyectos')
    if (retencion) bloqueo = { retencion, ancla }
  }
  /** Lets the scroll go once the wheel calms down (a trackpad's leftover momentum). */
  const desbloquear = () => bloqueo?.retencion.soltarAlCalmarse(() => (bloqueo = null))

  const terminarTodo = () => {
    clearTimeout(reloj)
    salida?.quitar()
    salida = null
    bloqueo?.retencion.soltar()
    bloqueo = null
  }

  /** Puts the scroll on project `indice` and holds it there until the change has played. */
  const fijarEn = (indice: number) => {
    bloquear(posicion(indice))
    reloj = window.setTimeout(desbloquear, DURACION_CAMBIO)
  }

  /** A scroll asked for project `indice`: shows it and holds the scroll while it plays. */
  const cambiar = (indice: number) => {
    if (duenaDelScroll()) return
    mostrar(indice)
    fijarEn(indice)
  }

  /** From the last project to the next view: plays the way out, then lands on the view. */
  const salir = () => {
    const desde = seccion()
    const hacia = vistaSiguiente()
    if (!desde || !hacia || duenaDelScroll()) return
    bloquear(posicion(ultimo))
    // The real view's first screen shows at once (it is off screen now): the copy is taken
    // from it as it will be, and nothing fades in after the landing.
    revelarAlAterrizar(hacia, window.innerHeight)
    const escena = armarSalida(desde, hacia)
    salida = escena
    void escena.reproducir('adelante').then(() => {
      if (salida !== escena) return
      // Lands where the copy was.
      const destino = llegada() ?? window.scrollY
      if (bloqueo) bloqueo.ancla = destino
      window.scrollTo({ top: destino, behavior: 'instant' })
      ultimoScroll = window.scrollY
      escena.quitar()
      salida = null
      desbloquear()
    })
  }

  /** From the next view back to the last project: the same, backwards. */
  const volver = () => {
    const desde = seccion()
    const hacia = vistaSiguiente()
    if (!desde || !hacia || duenaDelScroll()) return
    mostrar(ultimo)
    const escena = armarSalida(desde, hacia)
    escena.alFinal()
    salida = escena
    bloquear(posicion(ultimo))
    void escena.reproducir('atras').then(() => {
      if (salida !== escena) return
      escena.quitar()
      salida = null
      desbloquear()
    })
  }

  /** Plays what a gesture asks for. */
  const atender = (gesto: Gesto) => {
    if (gesto.tipo === 'salir') salir()
    else if (gesto.tipo === 'volver') volver()
    else if (gesto.tipo === 'mostrar') mostrar(gesto.indice)
    else if (gesto.tipo === 'cambiar') cambiar(gesto.indice)
  }

  /** A scroll asked, before the page moves: true if it played something (the page stays put). */
  const alPedir = (scroll: number, delta: number) => {
    if (!paso || bloqueo) return false
    atender(
      leerPedido({
        scroll,
        delta,
        inicio: inicio(),
        paso,
        ultimo,
        activo: activo(),
        llegada: llegada(),
      }),
    )
    return bloqueo !== null
  }

  /** The fallback for what has no wheel (the scrollbar, the keys, touch): reads the scroll. */
  const actualizar = () => {
    const scroll = window.scrollY
    const anterior = ultimoScroll
    ultimoScroll = scroll
    if (!paso) return
    if (bloqueo) {
      // While something plays the scroll stays put: the browser's own smooth scrolling
      // (started by the first wheel ticks) would otherwise drift it.
      if (Math.abs(scroll - bloqueo.ancla) >= 1) {
        window.scrollTo({ top: bloqueo.ancla, behavior: 'instant' })
        ultimoScroll = window.scrollY
      }
      return
    }
    // Another scene (the hero's transition) owns the scroll: its scroll is not a gesture.
    if (elScrollEsDeOtra('proyectos')) return
    atender(
      leerGesto({
        scroll,
        anterior,
        inicio: inicio(),
        paso,
        ultimo,
        activo: activo(),
        llegada: llegada(),
        navegando: hayNavegacion(),
      }),
    )
  }

  const disponer = () => {
    terminarTodo()
    limpiar()
    if (!puedeFijar()) return
    paso = Math.round(window.innerHeight * PASO)
    contenedor.style.setProperty('--recorrido-proyectos', `${paso * ultimo}px`)
    contenedor.style.setProperty('--tope-proyectos', `${rellenoSuperior()}px`)
    contenedor.setAttribute('data-fijada', '')
    // Start from wherever the scroll is (a reload can land anywhere).
    mostrar(indiceEn(window.scrollY - inicio(), paso, ultimo))
    ultimoScroll = window.scrollY
  }

  const alDesplazar = () => {
    cancelAnimationFrame(cuadro)
    cuadro = requestAnimationFrame(actualizar)
  }
  const alCambiarElEntorno = () => {
    cancelAnimationFrame(cuadro)
    cuadro = requestAnimationFrame(disponer)
  }

  // Next frame: the hero's layout (which places this wrapper) is set by then.
  cuadro = requestAnimationFrame(disponer)
  const dejarDeVigilar = vigilarNavegacion()
  const dejarDeAtender = atenderPedidos('proyectos', alPedir)
  window.addEventListener('scroll', alDesplazar, { passive: true })
  const dejarDeVigilarElEntorno = vigilarElEntorno(alCambiarElEntorno)

  return {
    /** A change or the way out is playing (this scene holds the scroll). */
    ocupado: () => bloqueo !== null,
    /**
     * Project `indice` was chosen by hand and is already on screen: while pinned, the scroll
     * moves to it (unseen) and holds while it plays. Outside the pinned stretch, or while
     * another scene owns the scroll, there is no scroll to move.
     */
    seguir(indice: number) {
      if (!paso || bloqueo || duenaDelScroll()) return
      if (!dentroDelTramo(window.scrollY - inicio(), ultimo * paso)) return
      fijarEn(indice)
    },
    desmontar() {
      dejarDeVigilar()
      dejarDeAtender()
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', alDesplazar)
      dejarDeVigilarElEntorno()
      terminarTodo()
      limpiar()
    },
  }
}

/**
 * The project that leaves slides out the other way while the new one comes in (the new one
 * slides in with CSS: ProyectosDestacados.module.css). It is a still copy laid over the old
 * panel, inert and hidden from screen readers; React's markup is not touched. Returns
 * whether it plays (not on a phone, with reduced motion or without Web Animations).
 */
export function despedirPanel(panel: HTMLElement | null, sentido: Sentido) {
  if (!panel || typeof panel.animate !== 'function' || !panel.getClientRects().length) return false
  if (prefiereMenosMovimiento()) return false
  const copia = copiaQuieta(panel)
  copia.removeAttribute('role')
  copia.removeAttribute('aria-labelledby')
  soloDecorado(copia)
  Object.assign(copia.style, {
    position: 'absolute',
    left: `${panel.offsetLeft}px`,
    top: `${panel.offsetTop}px`,
    width: `${panel.offsetWidth}px`,
    height: `${panel.offsetHeight}px`,
    margin: '0',
  })
  panel.after(copia)
  const salida = sentido === 'adelante' ? -56 : 56
  copia
    .animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translateX(${salida}px)` },
      ],
      { duration: DURACION_CAMBIO * 0.6, easing: SE_VA, fill: 'forwards' },
    )
    .finished.then(
      () => copia.remove(),
      () => copia.remove(),
    )
  return true
}
