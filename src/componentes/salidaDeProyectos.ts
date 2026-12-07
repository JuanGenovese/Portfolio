/**
 * From the featured project (on its last tab) to the next view, "Proyectos personales y
 * experiencia", and back. The pieces of this view make way for the next one:
 *   - right column: the notice, then (0.2 s later) the demo, slide out to the right;
 *   - left column, mirrored: the title, its description, the project's title and its
 *     description, 0.2 s apart, slide out to the left;
 *   - meanwhile the tabs leave in a row, left to right, each with a small bounce first;
 *   - all on one canvas: the section's background (its color, grid and glow) turns into
 *     the page's as the pieces leave, so only the pieces seem to move;
 *   - and 0.2 s before the last piece is gone, the next view's pieces come from the back to
 *     the front, from blurred and invisible to sharp, in 1.2 s.
 * It is built paused and plays either way (pestanasConScroll.ts decides when). The pieces
 * are the real ones (marked with data-salida); the next view is a copy laid inside the
 * section, inert and hidden from screen readers, exactly where the real one will be.
 */

import { copiaQuieta, mostrarYa, soloDecorado } from '@/movimiento/copias'
import { ACELERANDO, LLEGA, SALE } from '@/movimiento/curvas'
import { CLASE, DEMO_DEL_PANEL, selectorDeSalida, type LadoDeSalida } from '@/movimiento/marcas'

/** Between two pieces of the same column. */
const ESCALON = 200
/** What each piece takes to leave. */
const SALIDA = 750
/** Between two tabs, and what each one takes. */
const ESCALON_PESTANA = 90
const SALIDA_PESTANA = 480
/** The next view starts to show this long before the last piece is gone, and takes… */
const ANTICIPO_ENTRADA = 200
/** …this long to show. */
const DURACION_ENTRADA = 1200
/** Share of its time a piece takes to fade out (it keeps sliding a little after). */
const SE_APAGA = 0.7

/** One animation to build (they are all built together, so they can end in step). */
function plan(
  elemento: HTMLElement,
  cuadros: Keyframe[],
  retraso: number,
  duracion: number,
  easing: string,
) {
  return { elemento, cuadros, retraso, duracion, easing }
}

/**
 * The next view as it will look under the header once the page lands on it: `siguiente`
 * (the element the page lands on) at the top of the section's box, with its view around
 * it. Its entrance effects are already finished.
 */
function copiaDeLaSiguiente(seccion: HTMLElement, siguiente: HTMLElement) {
  const vista = vistaDe(siguiente)
  const cajaVista = vista.getBoundingClientRect()
  const cajaSiguiente = siguiente.getBoundingClientRect()
  const cajaSeccion = seccion.getBoundingClientRect()

  const caja = document.createElement('div')
  soloDecorado(caja)
  Object.assign(caja.style, {
    position: 'absolute',
    inset: '0',
    overflow: 'hidden',
    // No background of its own: the section's turns into it (one canvas).
    background: 'transparent',
    transformOrigin: '50% 35%',
    // Its own layer from the start: the blur and the zoom don't repaint the page.
    willChange: 'transform, opacity, filter',
  })
  const copia = copiaQuieta(vista)
  Object.assign(copia.style, {
    position: 'absolute',
    margin: '0',
    left: `${cajaVista.left - cajaSeccion.left}px`,
    top: `${cajaVista.top - cajaSiguiente.top}px`,
    width: `${cajaVista.width}px`,
  })
  caja.append(copia)
  return caja
}

/** The screen-sized view `elemento` belongs to (or itself, if it is in none). */
const vistaDe = (elemento: HTMLElement) =>
  elemento.closest<HTMLElement>(`.${CLASE.pantalla}`) ?? elemento

/**
 * The part of the next view that shows when the page lands on it is shown at once, as in
 * the copy: its fade-in on entering the screen would otherwise blink after the copy goes.
 */
export function revelarAlAterrizar(siguiente: HTMLElement, alto: number) {
  const tope = siguiente.getBoundingClientRect().top
  vistaDe(siguiente)
    .querySelectorAll<HTMLElement>(`.${CLASE.revelar}`)
    .forEach((nodo) => {
      if (nodo.getBoundingClientRect().top - tope <= alto) mostrarYa(nodo)
    })
}

/**
 * Builds the way out of `seccion` towards `siguiente`, paused at its start. `alFinal()`
 * jumps to the end (for the way back), `reproducir(sentido)` plays it, `quitar()` puts
 * every piece back and takes the copy away.
 */
export function armarSalida(seccion: HTMLElement, siguiente: HTMLElement) {
  const visibles = (selector: string) =>
    [...seccion.querySelectorAll<HTMLElement>(selector)].filter(
      (nodo) => nodo.getClientRects().length > 0,
    )
  const orden = (nodo: HTMLElement) => Number(nodo.dataset.orden ?? 0)
  const ancho = window.innerWidth
  const planes: ReturnType<typeof plan>[] = []
  /** When the last piece of this view is gone (faded out), in ms. */
  let ultimoEnIrse = 0
  const seVa = (momento: number) => (ultimoEnIrse = Math.max(ultimoEnIrse, momento))

  // Each column slides off its own side of the screen, fading on the way.
  const correr = (nodo: HTMLElement, lado: LadoDeSalida, escalon: number) => {
    const caja = nodo.getBoundingClientRect()
    const distancia = lado === 'derecha' ? ancho - caja.left : -caja.right
    planes.push(
      plan(
        nodo,
        [
          { transform: 'none', opacity: 1 },
          { offset: SE_APAGA, opacity: 0 },
          { transform: `translateX(${Math.round(distancia)}px)`, opacity: 0 },
        ],
        escalon * ESCALON,
        SALIDA,
        SALE,
      ),
    )
    seVa(escalon * ESCALON + SALIDA * SE_APAGA)
  }
  for (const lado of ['izquierda', 'derecha'] as const) {
    visibles(selectorDeSalida(lado)).forEach((nodo) => correr(nodo, lado, orden(nodo)))
  }
  // The demo card: right after the notice.
  const demo = visibles(DEMO_DEL_PANEL)[0]
  if (demo) correr(demo, 'derecha', 1)

  // The tabs, in a row from the left: a small step back, then away to the right.
  const fila = visibles(selectorDeSalida('pestanas'))[0]
  if (fila) {
    ;[...fila.children].forEach((pestana, i) =>
      planes.push(
        plan(
          pestana as HTMLElement,
          [
            { transform: 'none', opacity: 1 },
            { offset: 0.2, transform: 'translateX(-8px)', opacity: 1 },
            { transform: 'translateX(160px)', opacity: 0 },
          ],
          100 + i * ESCALON_PESTANA,
          SALIDA_PESTANA,
          ACELERANDO,
        ),
      ),
    )
    seVa(100 + (fila.children.length - 1) * ESCALON_PESTANA + SALIDA_PESTANA)
    // Its line goes once the last tab has left.
    planes.push(
      plan(
        fila,
        [
          { borderBottomColor: getComputedStyle(fila).borderBottomColor },
          { borderBottomColor: 'transparent' },
        ],
        100 + fila.children.length * ESCALON_PESTANA,
        SALIDA_PESTANA,
        'linear',
      ),
    )
    seVa(100 + fila.children.length * ESCALON_PESTANA + SALIDA_PESTANA)
  }

  // One canvas: while the pieces leave, the section's background becomes the page's (the
  // next view has none of its own), and its grid, glow and top line fade away.
  const fondoNuevo = getComputedStyle(document.body).backgroundColor
  const estiloSeccion = getComputedStyle(seccion)
  planes.push(
    plan(
      seccion,
      [{ backgroundColor: estiloSeccion.backgroundColor }, { backgroundColor: fondoNuevo }],
      0,
      ultimoEnIrse,
      'ease-in-out',
    ),
  )
  // The band it lays under the see-through header while pinned (globals.css) follows suit.
  if (estiloSeccion.boxShadow && estiloSeccion.boxShadow !== 'none') {
    planes.push(
      plan(
        seccion,
        [
          { boxShadow: estiloSeccion.boxShadow },
          { boxShadow: estiloSeccion.boxShadow.replace(/^rgba?\([^)]*\)/, fondoNuevo) },
        ],
        0,
        ultimoEnIrse,
        'ease-in-out',
      ),
    )
  }
  seccion
    .querySelectorAll<HTMLElement>(':scope > [aria-hidden="true"]')
    .forEach((decorado) =>
      planes.push(plan(decorado, [{ opacity: 1 }, { opacity: 0 }], 0, ultimoEnIrse, 'ease-in-out')),
    )

  // The next view, from the back to the front: blurred and invisible at first, it starts
  // to show just before the last piece of this one is gone.
  const copia = copiaDeLaSiguiente(seccion, siguiente)
  seccion.insertBefore(copia, seccion.lastElementChild)
  planes.push(
    plan(
      copia,
      [
        { transform: 'scale(0.9)', opacity: 0, filter: 'blur(16px)' },
        { transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' },
      ],
      Math.max(0, ultimoEnIrse - ANTICIPO_ENTRADA),
      DURACION_ENTRADA,
      LLEGA,
    ),
  )

  // Every animation ends at the same moment, so played backwards they keep in step.
  const total = Math.max(...planes.map((plan) => plan.retraso + plan.duracion))
  const animaciones = planes.map(({ elemento, cuadros, retraso, duracion, easing }) => {
    const animacion = elemento.animate(cuadros, {
      delay: retraso,
      duration: duracion,
      endDelay: total - retraso - duracion,
      easing,
      fill: 'both',
    })
    animacion.pause()
    return animacion
  })
  seccion.style.pointerEvents = 'none'

  return {
    /** Everything already gone and the next view in place (to play the way back). */
    alFinal() {
      animaciones.forEach((animacion) => (animacion.currentTime = total))
    },
    /** Plays it forwards (to the next view) or backwards; resolves when it has finished. */
    reproducir(sentido: 'adelante' | 'atras') {
      animaciones.forEach((animacion) => {
        animacion.currentTime = sentido === 'adelante' ? 0 : total
        animacion.playbackRate = sentido === 'adelante' ? 1 : -1
        animacion.play()
      })
      return Promise.all(animaciones.map((animacion) => animacion.finished)).then(
        () => undefined,
        () => undefined,
      )
    },
    quitar() {
      animaciones.forEach((animacion) => animacion.cancel())
      copia.remove()
      seccion.style.pointerEvents = ''
    },
  }
}
