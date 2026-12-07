import { CLASE } from './marcas'

/**
 * A still copy of `original` for a transition to move around, not attached anywhere yet: no
 * ids (they would repeat the real ones), no animations or transitions of its own, and what
 * fades in on entering the screen (Revelar) already shown. The real markup is never touched.
 */
export function copiaQuieta<T extends HTMLElement>(original: T): T {
  const copia = original.cloneNode(true) as T
  for (const nodo of [copia, ...copia.querySelectorAll<HTMLElement>('*')]) {
    nodo.removeAttribute('id')
    nodo.style.animation = 'none'
    nodo.style.transition = 'none'
    if (nodo.classList.contains(CLASE.revelar)) mostrarYa(nodo)
  }
  return copia
}

/** Shows at once, in its final state, something that fades in on entering the screen. */
export function mostrarYa(nodo: HTMLElement) {
  nodo.style.transition = 'none'
  nodo.style.opacity = '1'
  nodo.style.transform = 'none'
}

/** Takes a copy away from screen readers, the focus and the pointer: it is only seen. */
export function soloDecorado(nodo: HTMLElement) {
  nodo.setAttribute('aria-hidden', 'true')
  nodo.setAttribute('inert', '')
  nodo.style.pointerEvents = 'none'
}
