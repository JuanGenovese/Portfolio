/**
 * What the scripts ask the browser. The breakpoints mirror the CSS ones: change them
 * together.
 */
export const CONSULTA = {
  /** Desktop layout (the CSS switches at 768px). */
  escritorio: '(min-width: 768px)',
  /** Phone layout: below the desktop one. */
  movil: '(max-width: 767px)',
  /** A mouse (or a trackpad): something that hovers and points precisely. */
  conMouse: '(hover: hover) and (pointer: fine)',
  /** Room for the featured project to fit one screen (ProyectosDestacados.module.css). */
  pantallaAmplia: '(min-width: 1024px) and (min-height: 700px)',
  menosMovimiento: '(prefers-reduced-motion: reduce)',
} as const

/** Whether `consulta` matches now (false on the server or without matchMedia). */
export function seCumple(consulta: string) {
  return typeof window !== 'undefined' && !!window.matchMedia?.(consulta).matches
}

/** The user asked the system for less motion. */
export const prefiereMenosMovimiento = () => seCumple(CONSULTA.menosMovimiento)

/** The page's top scroll padding (the room left for the fixed header), in px. */
export function rellenoSuperior() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
}
