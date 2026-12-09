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

/**
 * Calls `alCambiar` whenever what a scene depends on may have changed: the viewport size (and
 * with it every breakpoint) or the reduced-motion preference, which no resize reports.
 * Returns the unsubscribe.
 */
export function vigilarElEntorno(alCambiar: () => void) {
  const menosMovimiento = window.matchMedia?.(CONSULTA.menosMovimiento)
  window.addEventListener('resize', alCambiar)
  menosMovimiento?.addEventListener('change', alCambiar)
  return () => {
    window.removeEventListener('resize', alCambiar)
    menosMovimiento?.removeEventListener('change', alCambiar)
  }
}

/** The page's top scroll padding (the room left for the fixed header), in px. */
export function rellenoSuperior() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
}
