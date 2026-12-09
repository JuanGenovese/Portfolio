/**
 * Scroll scene of the contact block (desktop, motion allowed). The block's wrapper gets
 * `data-escena` and room to scroll; the stage stays pinned to the screen meanwhile, and two
 * values follow the scroll:
 *
 * - `--p` (0 → 1): the card grows from its place in the page to the whole screen.
 * - `--q` (0 → 1, one per piece, a little after the one before): each word and button slides
 *   from its place in the card to its place in the final layout: the question on one centered
 *   line, the text under it and the three buttons in a row below.
 *
 * The final places come from an invisible copy of the content laid out the final way
 * (CSS `[data-final]`), measured and removed at once.
 *
 * Like the page's other scenes it never stays halfway: once the scroll gets into it, it
 * scrolls by itself to the end it was heading to (or back to the start, scrolling up),
 * owning the scroll meanwhile (directorDeScroll).
 */

import { avanceEn, entraEnElTramo, escalonado, tramo, vaHaciaElFinal } from './calculos'
import { copiaQuieta, soloDecorado } from './copias'
import { suave } from './curvas'
import { CONSULTA } from './entorno'
import { ID, SELECTOR_DE_CONTENIDO, SELECTOR_DE_PIEZA, SELECTOR_DE_TARJETA_3D } from './marcas'
import {
  atenderPedidos,
  desplazarHasta,
  duenaDelScroll,
  hayNavegacion,
  soltarElScroll,
  vigilarNavegacion,
} from './directorDeScroll'

/** Share of the scroll for each part: the card grows first, the content follows. */
const CRECER = [0, 0.6] as const
/** Each piece takes this much of the scroll to move; they set off one after another. */
const MOVER = 0.5
/** From the first piece setting off to the last: the title leads, the buttons close. */
const ACOMODAR = [0.2, 0.35] as const

/** How long it plays once it starts, whichever way, in ms (for the whole way). */
const DURACION = 1400

export function montarEscenaContacto(escenario: HTMLElement) {
  const raiz = escenario.parentElement
  if (!raiz || !window.matchMedia) return
  const escritorio = window.matchMedia(CONSULTA.escritorio)
  const sinMovimiento = window.matchMedia(CONSULTA.menosMovimiento)
  let apagar: (() => void) | null = null

  const decidir = () => {
    apagar?.()
    apagar = escritorio.matches && !sinMovimiento.matches ? encender(raiz, escenario) : null
  }
  decidir()
  escritorio.addEventListener('change', decidir)
  sinMovimiento.addEventListener('change', decidir)
  return () => {
    escritorio.removeEventListener('change', decidir)
    sinMovimiento.removeEventListener('change', decidir)
    apagar?.()
  }
}

/** Where an element sits inside `ancestro`, from the layout (no transforms, no 3D tilt). */
function posicion(elemento: HTMLElement, ancestro: HTMLElement) {
  let x = 0
  let y = 0
  let nodo: HTMLElement | null = elemento
  while (nodo && nodo !== ancestro) {
    x += nodo.offsetLeft
    y += nodo.offsetTop
    nodo = nodo.offsetParent as HTMLElement | null
  }
  return { x, y }
}

function encender(raiz: HTMLElement, escenario: HTMLElement) {
  const contenido = escenario.querySelector<HTMLElement>(SELECTOR_DE_CONTENIDO)
  const bloque = contenido?.parentElement
  // The 3D card's wrapper (Tarjeta3D): it lies flat while the block grows.
  const tarjeta = escenario.querySelector<HTMLElement>(SELECTOR_DE_TARJETA_3D)
  if (!contenido || !bloque || !tarjeta) return null
  const piezas = Array.from(contenido.querySelectorAll<HTMLElement>(SELECTOR_DE_PIEZA))
  let cuadro = 0
  let t = -1
  let ultimoScroll = window.scrollY

  const pintar = (avance: number) => {
    if (avance === t) return
    t = avance
    raiz.style.setProperty('--p', suave(tramo(t, CRECER)).toFixed(4))
    piezas.forEach((pieza, i) => {
      const salida = escalonado(i, piezas.length, ACOMODAR)
      pieza.style.setProperty('--q', suave(tramo(t, [salida, salida + MOVER])).toFixed(4))
    })
    tarjeta.dataset.plana = String(t > 0)
  }

  /** The scroll room of the scene, and the scroll at which it starts. */
  const medidas = () => ({
    recorrido: raiz.offsetHeight - escenario.offsetHeight,
    inicioEscena: raiz.getBoundingClientRect().top + window.scrollY,
  })

  /** Plays it by itself to one end (`final`: the grown card), if the scroll is free. */
  const reproducir = (final: boolean, { recorrido, inicioEscena } = medidas()) =>
    desplazarHasta('contacto', final ? inicioEscena + recorrido : inicioEscena, {
      duracion: DURACION,
      recorrido,
    })

  /** A scroll asked into the scene plays it to the end it heads to, before the page moves. */
  const alPedir = (scroll: number, delta: number) => {
    const actuales = medidas()
    const { recorrido, inicioEscena } = actuales
    if (recorrido <= 0) return false
    if (!entraEnElTramo(scroll, delta, [inicioEscena, inicioEscena + recorrido])) return false
    return reproducir(delta > 0, actuales)
  }

  /** The fallback for what has no wheel (the scrollbar, the keys, touch): reads the scroll. */
  const actualizar = () => {
    cancelAnimationFrame(cuadro)
    cuadro = requestAnimationFrame(() => {
      const actuales = medidas()
      const { recorrido, inicioEscena } = actuales
      if (recorrido <= 0) return
      const scroll = window.scrollY
      const anterior = ultimoScroll
      ultimoScroll = scroll
      const avance = avanceEn(scroll - inicioEscena, recorrido)
      pintar(avance)
      // Halfway: it plays by itself to the end the scroll was heading to (or the nearest
      // one). Not while a link of the page scrolls past (it only follows along then), nor
      // while a scene (this one included) owns the scroll.
      if (avance <= 0 || avance >= 1 || duenaDelScroll() || hayNavegacion()) return
      reproducir(vaHaciaElFinal(avance, scroll, anterior), actuales)
    })
  }

  const medir = () => {
    // First the scene layout (full-width stage), then its width for the card at rest.
    raiz.dataset.escena = ''
    raiz.style.setProperty('--ancho-escena', `${escenario.clientWidth}px`)
    // The card at rest: the content plus the block's padding.
    const relleno = getComputedStyle(bloque)
    const alto =
      contenido.offsetHeight + parseFloat(relleno.paddingTop) + parseFloat(relleno.paddingBottom)
    raiz.style.setProperty('--alto-inicial', `${alto}px`)
    // The final layout is centered in the part of the screen the header leaves free.
    const encabezado = document.getElementById(ID.encabezado)
    raiz.style.setProperty('--alto-barra', `${encabezado?.offsetHeight ?? 0}px`)

    // Start: the content is centered on the stage (the card is centered and so is it).
    const ancho = escenario.clientWidth
    const altoEscenario = escenario.clientHeight
    const origen = {
      x: (ancho - contenido.offsetWidth) / 2,
      y: (altoEscenario - contenido.offsetHeight) / 2,
    }
    const inicio = piezas.map((pieza) => posicion(pieza, contenido))

    // End: an invisible copy laid out the final way, over the whole stage.
    const copia = copiaQuieta(contenido)
    copia.removeAttribute('data-contenido')
    copia.dataset.final = ''
    soloDecorado(copia)
    escenario.append(copia)
    const fin = Array.from(copia.querySelectorAll<HTMLElement>(SELECTOR_DE_PIEZA)).map((pieza) =>
      posicion(pieza, copia),
    )
    copia.remove()

    piezas.forEach((pieza, i) => {
      const a = inicio[i]
      const b = fin[i]
      if (!a || !b) return
      pieza.style.setProperty('--dx', `${(b.x - origen.x - a.x).toFixed(1)}px`)
      pieza.style.setProperty('--dy', `${(b.y - origen.y - a.y).toFixed(1)}px`)
    })
    t = -1
    actualizar()
  }

  let esperaMedida = 0
  const alRedimensionar = () => {
    cancelAnimationFrame(esperaMedida)
    esperaMedida = requestAnimationFrame(medir)
  }

  /** Off once this instance is taken down: a later instance may own the same nodes. */
  let encendida = true
  medir()
  const dejarDeVigilar = vigilarNavegacion()
  const dejarDeAtender = atenderPedidos('contacto', alPedir)
  // The web font changes the word widths: measure again once it is in.
  document.fonts?.ready.then(() => {
    if (encendida) medir()
  })
  window.addEventListener('scroll', actualizar, { passive: true })
  window.addEventListener('resize', alRedimensionar)

  return () => {
    encendida = false
    dejarDeVigilar()
    dejarDeAtender()
    soltarElScroll('contacto')
    cancelAnimationFrame(cuadro)
    cancelAnimationFrame(esperaMedida)
    window.removeEventListener('scroll', actualizar)
    window.removeEventListener('resize', alRedimensionar)
    delete raiz.dataset.escena
    for (const nombre of ['--p', '--ancho-escena', '--alto-inicial', '--alto-barra']) {
      raiz.style.removeProperty(nombre)
    }
    for (const pieza of piezas) {
      pieza.style.removeProperty('--dx')
      pieza.style.removeProperty('--dy')
      pieza.style.removeProperty('--q')
    }
    delete tarjeta.dataset.plana
  }
}
