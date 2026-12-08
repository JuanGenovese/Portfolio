/**
 * First-load screen (PantallaDeCarga):
 *   1. a 3D file in the middle, in the navbar's colors, glows up and down ("loading") until
 *      the page is ready (load event and fonts), and at least MINIMO_MS;
 *   2. it lies flat, and its bottom-left corner is pulled into the bottom-left corner of the
 *      screen: the file stretches that way like rubber, the other corners follow, and on the
 *      way it turns from the navbar's colors into the loading bar's colors;
 *   3. there it is the start of the bar, which crosses the screen in CARGA_MS (speeding up,
 *      steady, slowing down) with its percentage glued to its right end;
 *   4. once full, the bar grows up until it fills the whole height of the screen (CRECER_MS);
 *   5. then, always full width, it shrinks from the bottom up (CERRAR_MS), uncovering the page
 *      while the hero plays its entrance.
 * With reduced motion it just fades out once the page is ready.
 */

import { tramo } from './calculos'
import { FUERTE, PAREJA, suave } from './curvas'
import { prefiereMenosMovimiento } from './entorno'
import { ancla, ID, selectorDeCarga, type ParteDeCarga } from './marcas'

const MINIMO_MS = 1000
const APLANAR_MS = 220
const TIRON_MS = 900
const CARGA_MS = 1000
const CRECER_MS = 450
const CERRAR_MS = 600
/** Width of the bar's start, which is what the file becomes in the corner. */
const ANCHO_INICIAL = 28

const ACELERA = 0.25
const FRENA = 0.25
const VELOCIDAD = 1 / (1 - ACELERA / 2 - FRENA / 2)

/**
 * Progress of the bar for a time fraction t (0 to 1): it speeds up for the first quarter,
 * keeps a constant speed in the middle half and slows down in the last quarter (a velocity
 * trapezoid). Each part joins the next at the same speed, so there are no jumps.
 */
export function avanceDeCarga(t: number) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  if (t < ACELERA) return (VELOCIDAD * t * t) / (2 * ACELERA)
  if (t <= 1 - FRENA) return VELOCIDAD * (ACELERA / 2 + (t - ACELERA))
  return 1 - (VELOCIDAD * (1 - t) ** 2) / (2 * FRENA)
}

const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, Math.max(0, ms)))

/** The page is ready: everything loaded, fonts in, and the file glowed for a moment. */
async function paginaLista() {
  const cargada =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((listo) => window.addEventListener('load', listo, { once: true }))
  await Promise.all([cargada, document.fonts?.ready, esperar(MINIMO_MS - performance.now())])
}

/**
 * The file as rubber: a flat copy of its shape (5 corners, the cut one included) whose
 * corners travel to the bar's start, each with its own delay. The bottom-left one leaves at
 * once; the far corner (top right) waits the longest. The shape stretches toward the corner
 * of the screen and then gathers into a ANCHO_INICIAL × alto block there.
 */
function estirar(capa: HTMLElement, icono: HTMLElement, alto: number) {
  const caja = icono.getBoundingClientRect()
  const corte = caja.height * 0.28
  const abajo = window.innerHeight
  type Punto = [number, number]
  // Top left, start of the cut, end of the cut, bottom right, bottom left.
  const desde: Punto[] = [
    [caja.left, caja.top],
    [caja.right - corte, caja.top],
    [caja.right, caja.top + corte],
    [caja.right, caja.bottom],
    [caja.left, caja.bottom],
  ]
  const hasta: Punto[] = [
    [0, abajo - alto],
    [ANCHO_INICIAL, abajo - alto],
    [ANCHO_INICIAL, abajo - alto],
    [ANCHO_INICIAL, abajo],
    [0, abajo],
  ]
  // Share of the time each corner waits before it starts to move.
  const espera = [0.32, 0.5, 0.5, 0.32, 0]

  // Glow around the shape (a filter on the parent follows the clipped child).
  const brillo = document.createElement('div')
  Object.assign(brillo.style, { position: 'absolute', inset: '0' })
  const goma = document.createElement('div')
  Object.assign(goma.style, { position: 'absolute', inset: '0' })
  const capaBarra = 'linear-gradient(90deg, var(--azul), var(--azul-2))'
  const colores = document.createElement('div')
  // The file's colors underneath, the bar's colors on top, fading in.
  Object.assign(colores.style, {
    position: 'absolute',
    inset: '0',
    background: 'var(--cara-archivo)',
  })
  const colorBarra = document.createElement('div')
  Object.assign(colorBarra.style, {
    position: 'absolute',
    inset: '0',
    backgroundColor: 'var(--azul)',
    backgroundImage: capaBarra,
    backgroundSize: `${ANCHO_INICIAL}px 100%`,
    backgroundRepeat: 'no-repeat',
    opacity: '0',
  })
  goma.append(colores, colorBarra)
  brillo.append(goma)
  capa.append(brillo)
  icono.style.visibility = 'hidden'

  return new Promise<void>((listo) => {
    const inicio = performance.now()
    const cuadro = (ahora: number) => {
      const t = Math.min(1, (ahora - inicio) / TIRON_MS)
      const puntos = desde.map(([x0, y0], i) => {
        const p = suave(tramo(t, [espera[i]!, 1]))
        const [x1, y1] = hasta[i]!
        return `${(x0 + (x1 - x0) * p).toFixed(1)}px ${(y0 + (y1 - y0) * p).toFixed(1)}px`
      })
      goma.style.clipPath = `polygon(${puntos.join(', ')})`
      colorBarra.style.opacity = suave(t).toFixed(3)
      // The glow cools from the file's cyan to the bar's blue, and fades a little.
      const tono = `color-mix(in srgb, var(--azul-2) ${(t * 100).toFixed(1)}%, var(--cian))`
      const alfa = ((0.7 - 0.25 * t) * 100).toFixed(1)
      brillo.style.filter = `drop-shadow(0 0 ${(18 - 4 * t).toFixed(1)}px color-mix(in srgb, ${tono} ${alfa}%, transparent))`
      if (t < 1) {
        requestAnimationFrame(cuadro)
        return
      }
      // The bar shows from the next frame on, at this very spot: then the rubber goes.
      requestAnimationFrame(() => {
        brillo.remove()
        listo()
      })
    }
    requestAnimationFrame(cuadro)
  })
}

type Parte = (nombre: ParteDeCarga) => HTMLElement

/** 2a. The file lies flat (quickly): it loses its tilt and its 3D edges. */
async function aplanar(capa: HTMLElement, parte: Parte) {
  await Promise.all([
    parte('cuerpo').animate(
      [{ transform: 'rotateX(16deg) rotateY(-24deg)' }, { transform: 'none' }],
      { duration: APLANAR_MS, easing: 'ease-out', fill: 'forwards' },
    ).finished,
    ...[...capa.querySelectorAll<HTMLElement>(selectorDeCarga('canto'))].map(
      (canto) =>
        canto.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: APLANAR_MS,
          fill: 'forwards',
        }).finished,
    ),
  ])
}

/**
 * 3. The bar takes over from the file, from the same spot and size, and fills the width of
 * the screen while the percentage counts up at its right end.
 */
function cargar(barra: HTMLElement, porcentaje: HTMLElement, alto: number) {
  const titulo = document.querySelector(`${ancla(ID.proyectoDestacado)} h2`)
  if (titulo) {
    const letra = getComputedStyle(titulo)
    Object.assign(porcentaje.style, {
      fontSize: letra.fontSize,
      fontWeight: letra.fontWeight,
      fontStretch: letra.fontStretch,
      letterSpacing: letra.letterSpacing,
    })
  }
  Object.assign(barra.style, {
    height: `${alto}px`,
    width: `${ANCHO_INICIAL}px`,
    visibility: 'visible',
  })
  Object.assign(porcentaje.style, { bottom: `${alto + 12}px`, visibility: 'visible' })
  return new Promise<void>((listo) => {
    const inicio = performance.now()
    const cuadro = (ahora: number) => {
      const avance = avanceDeCarga((ahora - inicio) / CARGA_MS)
      const ancho = ANCHO_INICIAL + avance * (window.innerWidth - ANCHO_INICIAL)
      barra.style.width = `${ancho}px`
      porcentaje.textContent = `${Math.round(avance * 100)}%`
      // Right edge of the label on the right end of the bar.
      porcentaje.style.transform = `translateX(${Math.max(0, ancho - porcentaje.offsetWidth)}px)`
      if (ahora - inicio < CARGA_MS) requestAnimationFrame(cuadro)
      else listo()
    }
    requestAnimationFrame(cuadro)
  })
}

/**
 * 4. Full: the bar grows up to the top of the screen (its bottom stays put). The percentage
 * would be pushed off the top, so it goes as the bar starts to grow.
 */
async function crecer(barra: HTMLElement, porcentaje: HTMLElement, alto: number) {
  porcentaje.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' })
  await barra.animate([{ height: `${alto}px` }, { height: `${window.innerHeight}px` }], {
    duration: CRECER_MS,
    easing: PAREJA,
    fill: 'forwards',
  }).finished
}

/**
 * 5. The bar is the whole screen now: the dark background goes, and the bar shrinks from the
 * bottom up (its top stays put), full width all the time, uncovering the page.
 */
async function destapar(capa: HTMLElement, barra: HTMLElement) {
  capa.style.background = 'transparent'
  barra.getAnimations().forEach((animacion) => animacion.cancel())
  Object.assign(barra.style, {
    top: '0',
    bottom: 'auto',
    height: `${window.innerHeight}px`,
    width: '100%',
    transformOrigin: '50% 0',
  })
  capa.dataset.estado = 'saliendo'
  await barra.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], {
    duration: CERRAR_MS,
    easing: FUERTE,
    fill: 'forwards',
  }).finished
}

export async function reproducirCarga() {
  const capa = document.getElementById(ID.carga)
  if (!capa || capa.dataset.estado) return
  alVolverDeUnReinicio()
  capa.dataset.estado = 'esperando'
  const parte: Parte = (nombre) => capa.querySelector<HTMLElement>(selectorDeCarga(nombre))!

  try {
    await paginaLista()

    if (prefiereMenosMovimiento()) {
      capa.dataset.estado = 'saliendo'
      await capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
        .finished
      return
    }

    // 2. Pulled into the corner. First the file lies flat, then it behaves like rubber: its
    // bottom-left corner is pulled into the corner of the screen and leads, the other corners
    // follow later (the far one, last), so it stretches that way and finally gathers into the
    // start of the bar, taking on the bar's colors on the way.
    capa.dataset.estado = 'tirando'
    const icono = parte('icono')
    const alto = document.querySelector('header')?.getBoundingClientRect().height ?? 64
    icono.style.animation = 'none'
    await aplanar(capa, parte)
    await estirar(capa, icono, alto)

    const barra = parte('barra')
    const porcentaje = parte('porcentaje')
    capa.dataset.estado = 'cargando'
    await cargar(barra, porcentaje, alto)
    await crecer(barra, porcentaje, alto)
    await destapar(capa, barra)
  } finally {
    capa.dataset.estado = 'listo'
    capa.getAnimations({ subtree: true }).forEach((animacion) => animacion.cancel())
  }
}

/** Set before a restart (reiniciarConCarga): the reloaded page starts at the top. */
const CLAVE_REINICIO = 'reinicio-con-carga'

/**
 * Starts the page over: the loading screen covers it again at once (back in its first
 * state, the file glowing in the middle), and under it the page reloads at the top, so
 * every scene and demo starts fresh and the loading screen plays again from there.
 */
export function reiniciarConCarga() {
  const capa = document.getElementById(ID.carga)
  if (capa) {
    capa.getAnimations({ subtree: true }).forEach((animacion) => animacion.cancel())
    // Back to the first state: what the script changed goes (the slices keep --capa).
    capa.style.background = ''
    for (const nombre of ['icono', 'barra', 'porcentaje'] as const) {
      capa.querySelector(selectorDeCarga(nombre))?.removeAttribute('style')
    }
    const porcentaje = capa.querySelector(selectorDeCarga('porcentaje'))
    if (porcentaje) porcentaje.textContent = '0%'
    delete capa.dataset.estado
  }
  try {
    sessionStorage.setItem(CLAVE_REINICIO, '1')
  } catch {
    // Storage blocked: the manual scroll restoration below still starts it at the top.
  }
  // Not where the scroll was, and not at a #section from the address.
  history.scrollRestoration = 'manual'
  history.replaceState(history.state, '', location.pathname + location.search)
  location.reload()
}

/** After a restart: start at the top, then let the browser restore the scroll as usual. */
function alVolverDeUnReinicio() {
  let reinicio = false
  try {
    reinicio = sessionStorage.getItem(CLAVE_REINICIO) !== null
    sessionStorage.removeItem(CLAVE_REINICIO)
  } catch {
    return
  }
  if (!reinicio) return
  window.scrollTo({ top: 0, behavior: 'instant' })
  const restaurar = () => (history.scrollRestoration = 'auto')
  if (document.readyState === 'complete') setTimeout(restaurar, 0)
  else window.addEventListener('load', () => setTimeout(restaurar, 0), { once: true })
}
