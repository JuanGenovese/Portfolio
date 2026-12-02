/**
 * Light or dark theme; dark is the main one. The choice lives in `data-tema` on <html>: the
 * server renders it dark, a tiny script swaps in a saved choice before the first paint, and the
 * header switch changes it.
 */
export type Tema = 'claro' | 'oscuro'

export const CLAVE_DEL_TEMA = 'tema'
export const TEMA_PRINCIPAL: Tema = 'oscuro'

/** Runs inline in <head>, before React: no flash of the wrong theme. */
export const SCRIPT_DEL_TEMA = `try{var t=localStorage.getItem('${CLAVE_DEL_TEMA}');if(t==='claro'||t==='oscuro')document.documentElement.dataset.tema=t}catch(e){}`

export function temaActual(): Tema {
  return document.documentElement.dataset.tema === 'claro' ? 'claro' : 'oscuro'
}

export function aplicarTema(tema: Tema) {
  document.documentElement.dataset.tema = tema
  try {
    localStorage.setItem(CLAVE_DEL_TEMA, tema)
  } catch {
    // Private mode or storage off: the theme still applies for this visit.
  }
}

/** Lets React follow the attribute, whoever changes it. */
export function alCambiarElTema(avisar: () => void) {
  const observador = new MutationObserver(avisar)
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] })
  return () => observador.disconnect()
}
