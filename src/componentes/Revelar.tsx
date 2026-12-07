'use client'

import { useEffect, useRef, useState, type HTMLAttributes } from 'react'
import { CLASE } from '@/movimiento/marcas'

/**
 * Fades and lifts its content in the first time 12% of it enters the screen. With reduced
 * motion the CSS shows it at once; without IntersectionObserver it shows from the start.
 */
export function Revelar({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  const elemento = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const nodo = elemento.current
    if (!nodo) return
    if (!('IntersectionObserver' in window)) {
      // Older browsers: no observer, no reveal effect; the content simply shows.
      queueMicrotask(() => setVisible(true))
      return
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          setVisible(true)
          observador.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [])

  return (
    <div
      ref={elemento}
      className={`${CLASE.revelar} ${className}`}
      data-visible={visible}
      {...props}
    />
  )
}
