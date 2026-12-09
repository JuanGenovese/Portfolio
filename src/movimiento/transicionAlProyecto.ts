/**
 * Scroll-driven transition from the hero to the featured project (desktop, motion allowed).
 * The hero stays pinned for two screens of scroll. As soon as you scroll into them the
 * transition plays by itself to the end (DURACION_REPRODUCCION), and backwards when you
 * scroll back up from the section: it never stays halfway. Along the way:
 *   1. the text of "Ver el proyecto destacado" hides up into its own line;
 *   2. the title hides line by line, top to bottom, and then the lead;
 *   3. "Descargar CV" flies to the CV button in the header and merges into it;
 *   4. the "Ver el proyecto" button grows until it covers the view below the header, and
 *      inside it the next view (only the content) grows along with it, like a small screen;
 *   5. at the end of that scroll the real section sits exactly where the small screen was,
 *      so the cover goes away and the page keeps scrolling as usual.
 *
 * Layout (globals.css, desktop only): the hero sits in `.escena-inicio`, pinned with
 * `position: sticky`; the wrapper is one scroll (RECORRIDO) taller, and the section moves up
 * (negative margin) so that it lands under the header right when that scroll ends.
 * Everything animates on copies in a layer of their own: the React markup is never touched.
 */

import { avanceEn, entraEnElTramo, renglones, vaHaciaElFinal } from './calculos'
import { copiaQuieta } from './copias'
import { FUERTE, LLEGA } from './curvas'
import {
  CONSULTA,
  prefiereMenosMovimiento,
  rellenoSuperior,
  seCumple,
  vigilarElEntorno,
} from './entorno'
import { ATRIBUTO_DE_TRANSICION, ID, selectorDeTransicion, type PiezaDeTransicion } from './marcas'
import {
  atenderPedidos,
  desplazarHasta,
  duenaDelScroll,
  elScrollEsDeOtra,
  hayNavegacion,
  soltarElScroll,
  vigilarNavegacion,
} from './directorDeScroll'

/** A part of the timeline: when it starts and how long it takes, in ms. */
interface Tramo {
  inicio: number
  duracion: number
}
const fin = ({ inicio, duracion }: Tramo) => inicio + duracion

/** How long a word takes to go up into its line. */
const ESCONDER = 420

/** The timeline of the transition, in ms. Each part that follows another starts from it. */
const LINEA = (() => {
  /** 1. The button's text goes up into its line. */
  const textoDelBoton: Tramo = { inicio: 0, duracion: 320 }
  /** 2. Title, then lead, line by line: when the first line goes, and the step to the next. */
  const titulo = { inicio: 80, escalon: 90 }
  const bajada = { inicio: 300, escalon: 60 }
  /** 3. "Descargar CV" flies to the header… */
  const vuelo: Tramo = { inicio: 140, duracion: 700 }
  /** …and the header's button takes the hit as it lands. */
  const golpe: Tramo = { inicio: fin(vuelo), duracion: 380 }
  /** 4. The button grows over the view below the header. */
  const telon: Tramo = { inicio: 400, duracion: 760 }
  return { textoDelBoton, titulo, bajada, vuelo, golpe, telon }
})()

/** The whole timeline, in ms. Scrolling maps 0–RECORRIDO px onto 0–DURACION ms. */
const DURACION = Math.max(fin(LINEA.golpe), fin(LINEA.telon))
/**
 * How much scroll the transition spans, as a share of the window height. It plays by itself
 * once started, so this sets the room it plays over, not how fast it goes.
 */
const RECORRIDO = 2

/** Desktop, motion allowed and a browser that can animate: otherwise the page scrolls plain. */
export function puedeAnimar() {
  return (
    typeof window !== 'undefined' &&
    typeof Element.prototype.animate === 'function' &&
    seCumple(CONSULTA.escritorio) &&
    !prefiereMenosMovimiento()
  )
}

const pieza = (nombre: PiezaDeTransicion) =>
  document.querySelector<HTMLElement>(selectorDeTransicion(nombre))

/** A copy of `original` fixed exactly on top of it, inside `capa`. */
function calcar(original: HTMLElement, capa: HTMLElement) {
  const caja = original.getBoundingClientRect()
  const estilo = getComputedStyle(original)
  const copia = copiaQuieta(original)
  copia.removeAttribute(ATRIBUTO_DE_TRANSICION)
  Object.assign(copia.style, {
    position: 'fixed',
    left: `${caja.left}px`,
    top: `${caja.top}px`,
    width: `${caja.width}px`,
    height: `${caja.height}px`,
    margin: '0',
    boxSizing: 'border-box',
    animation: 'none',
    opacity: '1',
    transform: 'none',
    // Inherited from the hero, which the copy no longer sits in.
    color: estilo.color,
    font: estilo.font,
    fontStretch: estilo.fontStretch,
    letterSpacing: estilo.letterSpacing,
    textAlign: estilo.textAlign,
  })
  capa.append(copia)
  return { copia, caja }
}

/**
 * Wraps every word of `raiz` in an inline-block span (spaces stay as text, so lines break
 * where they did) and returns them with their line number, counted top to bottom. Words in
 * gradient text (background-clip: text) get their slice of the gradient, so nothing jumps.
 */
function partirEnPalabras(raiz: HTMLElement) {
  const textos: Text[] = []
  const recorrido = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
  while (recorrido.nextNode()) textos.push(recorrido.currentNode as Text)

  const palabras: HTMLElement[] = []
  for (const texto of textos) {
    if (!texto.data.trim()) continue
    const partes = document.createDocumentFragment()
    for (const trozo of texto.data.split(/(\s+)/)) {
      if (!trozo) continue
      if (/^\s+$/.test(trozo)) {
        partes.append(trozo)
        continue
      }
      const palabra = document.createElement('span')
      palabra.textContent = trozo
      palabra.style.display = 'inline-block'
      palabras.push(palabra)
      partes.append(palabra)
    }
    texto.replaceWith(partes)
  }

  // Hidden pieces (the phone-only copy) have no box: leave them out.
  const visibles = palabras.filter((palabra) => palabra.getClientRects().length > 0)

  // Gradient text: each word paints its own piece of the parent's gradient.
  const conDegrade = new Set<HTMLElement>()
  for (const palabra of visibles) {
    let padre = palabra.parentElement
    while (padre && padre !== raiz.parentElement) {
      const estilo = getComputedStyle(padre)
      const clip = estilo.backgroundClip || estilo.getPropertyValue('-webkit-background-clip')
      if (clip === 'text') break
      padre = padre.parentElement
    }
    if (!padre || padre === raiz.parentElement) continue
    const estilo = getComputedStyle(padre)
    const bloque = padre.getBoundingClientRect()
    const caja = palabra.getBoundingClientRect()
    Object.assign(palabra.style, {
      backgroundImage: estilo.backgroundImage,
      backgroundSize: `${bloque.width}px ${bloque.height}px`,
      backgroundPosition: `${bloque.left - caja.left}px ${bloque.top - caja.top}px`,
      backgroundRepeat: 'no-repeat',
      backgroundClip: 'text',
      color: 'transparent',
    })
    palabra.style.setProperty('-webkit-background-clip', 'text')
    conDegrade.add(padre)
  }
  conDegrade.forEach((padre) => (padre.style.backgroundImage = 'none'))

  // Line number: words whose tops sit within a few px share a line.
  const lineas = renglones(visibles.map((palabra) => palabra.getBoundingClientRect().top))
  return visibles.map((palabra, i) => ({ palabra, linea: lineas[i]! }))
}

/**
 * The text slides up and is cut at the top of its own line, as if it went back into it: the
 * clip grows from the top exactly as fast as the text rises.
 */
function esconderEnSuRenglon(elemento: HTMLElement, retraso: number, duracion = ESCONDER) {
  return elemento.animate(
    [
      // The top of the clip is the top of the line: whatever rises past it is cut. The clip
      // grows as fast as the text rises (130%), so descenders (g, q, y) go too.
      { transform: 'translateY(0)', clipPath: 'inset(0% -8% -30% -8%)' },
      { transform: 'translateY(-130%)', clipPath: 'inset(130% -8% -30% -8%)' },
    ],
    { duration: duracion, delay: retraso, easing: LLEGA, fill: 'both' },
  )
}

/** Line by line, top to bottom. */
function esconderRenglones(
  raiz: HTMLElement,
  { inicio, escalon }: { inicio: number; escalon: number },
) {
  return partirEnPalabras(raiz).map(({ palabra, linea }) =>
    esconderEnSuRenglon(palabra, inicio + linea * escalon),
  )
}

/**
 * The view that comes next, as it will look under the header once the page jumps there:
 * the section from its top edge, `ancho` × `alto` px, starting `arriba` px from the top of
 * the window (the header's bottom). It is a copy (inert, hidden from screen readers), with
 * its entrance animations already finished. The header is not in it: the real one stays.
 */
function pantallaSiguiente(destino: HTMLElement, ancho: number, alto: number, arriba: number) {
  const mini = document.createElement('div')
  mini.setAttribute('inert', '')
  Object.assign(mini.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: `${ancho}px`,
    height: `${alto}px`,
    overflow: 'hidden',
    transformOrigin: '0 0',
    background: getComputedStyle(destino).backgroundColor,
  })
  // Where the jump will leave the section: under the page's scroll padding (the header).
  const margen = rellenoSuperior() + (parseFloat(getComputedStyle(destino).scrollMarginTop) || 0)
  const seccion = copiaQuieta(destino)
  Object.assign(seccion.style, {
    position: 'absolute',
    margin: '0',
    // The real one is see-through until the hand-over; the copy is not.
    opacity: '1',
    left: '0',
    top: `${margen - arriba}px`,
    width: `${ancho}px`,
  })
  mini.append(seccion)
  return mini
}

/** The pieces of the hero the transition moves, marked in the markup with data-transicion. */
function piezas() {
  return {
    titulo: pieza('titulo'),
    bajada: pieza('bajada'),
    cv: pieza('cv'),
    boton: pieza('ver-proyecto'),
    cvDelEncabezado: pieza('cv-destino'),
  }
}

/**
 * Builds the whole transition, paused, on copies laid over the hero. `ir(ms)` puts it at
 * that moment of the timeline; `quitar()` takes it all away and shows the hero again.
 */
function armarEscena(destino: HTMLElement) {
  const { titulo, bajada, cv, boton, cvDelEncabezado } = piezas()
  if (!titulo || !bajada || !cv || !boton) return null

  const capa = document.createElement('div')
  capa.setAttribute('aria-hidden', 'true')
  capa.setAttribute('inert', '')
  Object.assign(capa.style, { position: 'fixed', inset: '0', zIndex: '100', pointerEvents: 'none' })
  document.body.append(capa)

  const originales = [titulo, bajada, cv, boton]
  const [copiaTitulo, copiaBajada, copiaCv, copiaBoton] = originales.map((o) => calcar(o, capa))
  originales.forEach((original) => (original.style.visibility = 'hidden'))
  const animaciones: Animation[] = []

  // 1. The button's text goes up into its line.
  const textoDelBoton = document.createElement('span')
  textoDelBoton.style.display = 'inline-flex'
  textoDelBoton.style.alignItems = 'center'
  textoDelBoton.append(...copiaBoton!.copia.childNodes)
  copiaBoton!.copia.append(textoDelBoton)
  animaciones.push(
    esconderEnSuRenglon(textoDelBoton, LINEA.textoDelBoton.inicio, LINEA.textoDelBoton.duracion),
  )

  // 2. Title, then lead, line by line from the top.
  animaciones.push(...esconderRenglones(copiaTitulo!.copia, LINEA.titulo))
  animaciones.push(...esconderRenglones(copiaBajada!.copia, LINEA.bajada))

  // 3. "Descargar CV" flies to the header and merges with its button, which takes the hit.
  if (cvDelEncabezado) {
    const desde = copiaCv!.caja
    const hasta = cvDelEncabezado.getBoundingClientRect()
    copiaCv!.copia.style.transformOrigin = '0 0'
    animaciones.push(
      copiaCv!.copia.animate(
        [
          { transform: 'none', opacity: 1 },
          { offset: 0.85, opacity: 1 },
          {
            transform: `translate(${hasta.left - desde.left}px, ${hasta.top - desde.top}px) scale(${hasta.width / desde.width}, ${hasta.height / desde.height})`,
            opacity: 0,
          },
        ],
        { duration: LINEA.vuelo.duracion, delay: LINEA.vuelo.inicio, easing: FUERTE, fill: 'both' },
      ),
      cvDelEncabezado.animate(
        [
          { transform: 'scale(1)', filter: 'brightness(1)' },
          { transform: 'scale(1.08)', filter: 'brightness(1.35)' },
          { transform: 'scale(1)', filter: 'brightness(1)' },
        ],
        { duration: LINEA.golpe.duracion, delay: LINEA.golpe.inicio, easing: LLEGA },
      ),
    )
  }

  // 4. The button (its border included) grows over the view below the header, filling with
  // the section's color, and the next view grows inside it.
  const cajaBoton = copiaBoton!.caja
  const estiloBoton = getComputedStyle(boton)
  const fondo = getComputedStyle(destino).backgroundColor
  const arriba = Math.max(
    0,
    document.getElementById(ID.encabezado)?.getBoundingClientRect().bottom ?? 0,
  )
  const ancho = window.innerWidth
  const alto = window.innerHeight - arriba
  const telon = document.createElement('div')
  Object.assign(telon.style, {
    position: 'fixed',
    boxSizing: 'border-box',
    overflow: 'hidden',
    border: `${estiloBoton.borderTopWidth} solid ${estiloBoton.borderTopColor}`,
  })
  const mini = pantallaSiguiente(destino, ancho, alto, arriba)
  telon.append(mini)
  capa.append(telon)
  const caja = (izquierda: number, tope: number, w: number, h: number) => ({
    left: `${izquierda}px`,
    top: `${tope}px`,
    width: `${w}px`,
    height: `${h}px`,
  })
  const tiempo = {
    duration: LINEA.telon.duracion,
    delay: LINEA.telon.inicio,
    easing: FUERTE,
    fill: 'both' as const,
  }
  animaciones.push(
    // The button's own box is hidden as the grown one takes its place: in the last ms
    // before it starts to grow.
    copiaBoton!.copia.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 1,
      delay: LINEA.telon.inicio - 1,
      fill: 'both',
    }),
    telon.animate(
      [
        {
          ...caja(cajaBoton.left, cajaBoton.top, cajaBoton.width, cajaBoton.height),
          backgroundColor: 'transparent',
          borderColor: estiloBoton.borderTopColor,
          opacity: 0,
        },
        { offset: 0.001, opacity: 1 },
        { offset: 0.25, backgroundColor: fondo },
        {
          ...caja(0, arriba, ancho, alto),
          backgroundColor: fondo,
          borderColor: 'transparent',
          opacity: 1,
        },
      ],
      tiempo,
    ),
    // Same curve as the box, and always its width: it grows evenly, nothing gets squashed.
    mini.animate(
      [
        { transform: `scale(${cajaBoton.width / ancho})`, opacity: 0 },
        { offset: 0.3, opacity: 1 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      tiempo,
    ),
  )
  animaciones.forEach((animacion) => animacion.pause())

  return {
    ir(ms: number) {
      animaciones.forEach((animacion) => (animacion.currentTime = ms))
    },
    mostrar(visible: boolean) {
      capa.style.display = visible ? '' : 'none'
      originales.forEach((original) => (original.style.visibility = visible ? 'hidden' : ''))
    },
    quitar() {
      animaciones.forEach((animacion) => animacion.cancel())
      capa.remove()
      originales.forEach((original) => (original.style.visibility = ''))
    },
  }
}

/** How long the transition plays once it starts, whichever way, in ms (for the whole way). */
const DURACION_REPRODUCCION = 1600

/**
 * Plays the transition to its end by scrolling there by itself, if the scroll is free.
 * Returns whether it plays.
 */
function reproducir(hasta: number, alLlegar?: () => void) {
  return desplazarHasta('inicio', hasta, {
    duracion: DURACION_REPRODUCCION,
    recorrido: window.innerHeight * RECORRIDO,
    alLlegar,
  })
}

/**
 * Mounts the scroll-driven transition on the hero's wrapper (EscenaInicio). Returns a
 * function that undoes everything (layout included). Does nothing on a phone or with reduced
 * motion.
 */
export function montarEscena(contenedor: HTMLElement) {
  const raiz = document.documentElement
  const destino = document.getElementById(ID.proyectoDestacado)
  if (!destino) return () => {}

  let escena: ReturnType<typeof armarEscena> = null
  let recorrido = 0
  let cuadro = 0
  let ultimoScroll = window.scrollY

  const limpiarDisposicion = () => {
    ;['--recorrido-escena', '--tope-escena', '--solape-escena'].forEach((variable) =>
      raiz.style.removeProperty(variable),
    )
    destino.style.opacity = ''
    destino.style.pointerEvents = ''
  }

  /** Sizes the pinned hero, its extra scroll and the section's overlap for this window. */
  const disponer = () => {
    escena?.quitar()
    escena = null
    limpiarDisposicion()
    recorrido = 0
    if (!puedeAnimar()) return
    const pin = contenedor.firstElementChild as HTMLElement | null
    if (!pin) return
    const tope = contenedor.getBoundingClientRect().top + window.scrollY
    const relleno = rellenoSuperior()
    recorrido = Math.round(window.innerHeight * RECORRIDO)
    raiz.style.setProperty('--recorrido-escena', `${recorrido}px`)
    raiz.style.setProperty('--tope-escena', `${tope}px`)
    // At scroll = recorrido, the section must sit right under the scroll padding.
    raiz.style.setProperty('--solape-escena', `${relleno - tope - pin.offsetHeight}px`)
    actualizar()
  }

  const actualizar = () => {
    if (!recorrido) return
    // Another scene (the project tabs) owns the scroll: its jitter is not for the hero.
    if (elScrollEsDeOtra('inicio')) return
    const scroll = window.scrollY
    const anterior = ultimoScroll
    ultimoScroll = scroll
    const avance = avanceEn(scroll, recorrido)
    // The real section shows only once it is exactly where the small screen left it.
    destino.style.opacity = avance < 1 ? '0' : ''
    destino.style.pointerEvents = avance < 1 ? 'none' : ''
    if (avance === 0) {
      escena?.quitar()
      escena = null
      return
    }
    if (avance >= 1) {
      escena?.mostrar(false)
      return
    }
    escena ??= armarEscena(destino)
    escena?.mostrar(true)
    escena?.ir(avance * DURACION)
    // Halfway: it plays by itself to the end the scroll was heading to (or the nearest one,
    // after a reload in the middle).
    // (Not while a link of the page scrolls past: the hero only follows along then.)
    if (!duenaDelScroll() && !hayNavegacion()) {
      reproducir(vaHaciaElFinal(avance, scroll, anterior) ? recorrido : 0)
    }
  }

  /** A scroll asked into the transition plays it to the end it heads to, before the page moves. */
  const alPedir = (scroll: number, delta: number) =>
    !!recorrido &&
    entraEnElTramo(scroll, delta, [0, recorrido]) &&
    reproducir(delta > 0 ? recorrido : 0)

  const alDesplazar = () => {
    cancelAnimationFrame(cuadro)
    cuadro = requestAnimationFrame(actualizar)
  }
  const alCambiarElEntorno = () => {
    cancelAnimationFrame(cuadro)
    cuadro = requestAnimationFrame(disponer)
  }

  /**
   * A link to something in the hero ("#inicio", say): the hero is pinned, so the browser
   * would aim at wherever it is stuck (the end of its stretch, halfway through the
   * transition). It goes to the hero at rest instead.
   */
  const alHacerClic = (evento: MouseEvent) => {
    if (!recorrido || evento.defaultPrevented) return
    const link = (evento.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]')
    if (!link || link.hasAttribute(ATRIBUTO_DE_TRANSICION) || link.hash.length < 2) return
    const objetivo = document.getElementById(decodeURIComponent(link.hash.slice(1)))
    if (!objetivo || !contenedor.contains(objetivo)) return
    evento.preventDefault()
    const reposo = Math.max(
      0,
      contenedor.getBoundingClientRect().top + window.scrollY - rellenoSuperior(),
    )
    history.pushState(null, '', link.hash)
    window.scrollTo({ top: reposo, behavior: 'smooth' })
  }

  disponer()
  const dejarDeVigilar = vigilarNavegacion()
  const dejarDeAtender = atenderPedidos('inicio', alPedir)
  document.addEventListener('click', alHacerClic)
  window.addEventListener('scroll', alDesplazar, { passive: true })
  const dejarDeVigilarElEntorno = vigilarElEntorno(alCambiarElEntorno)
  return () => {
    dejarDeVigilar()
    dejarDeAtender()
    document.removeEventListener('click', alHacerClic)
    cancelAnimationFrame(cuadro)
    window.removeEventListener('scroll', alDesplazar)
    dejarDeVigilarElEntorno()
    soltarElScroll('inicio')
    escena?.quitar()
    limpiarDisposicion()
  }
}

/**
 * The "Ver el proyecto destacado" button: plays the whole transition down to the section,
 * the same way scrolling does, and leaves the focus there.
 */
export function irAlProyecto(boton: HTMLAnchorElement) {
  const destino = document.querySelector<HTMLElement>(boton.hash)
  if (!destino) return
  const hasta = destino.getBoundingClientRect().top + window.scrollY - rellenoSuperior()
  reproducir(hasta, () => {
    history.pushState(null, '', boton.hash)
    destino.setAttribute('tabindex', '-1')
    destino.focus({ preventScroll: true })
  })
}
