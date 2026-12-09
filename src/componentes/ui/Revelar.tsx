'use client'

import { useEffect, useRef, type HTMLAttributes } from 'react'
import { CLASE } from '@/movimiento/marcas'

/**
 * Fades and lifts its content in the first time 12% of it enters the screen. With reduced
 * motion the CSS shows it at once; without IntersectionObserver it shows from the start.
 * It marks the element itself (`data-visible`), so revealing it re-renders nothing.
 */
export function Revelar({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  const elemento = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const nodo = elemento.current
    if (!nodo) return
    const mostrar = () => {
      nodo.dataset.visible = 'true'
    }
    // Older browsers: no observer, no reveal effect; the content simply shows.
    if (!('IntersectionObserver' in window)) {
      mostrar()
      return
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          mostrar()
          observador.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [])

  return <div ref={elemento} className={`${CLASE.revelar} ${className}`} {...props} />
}
