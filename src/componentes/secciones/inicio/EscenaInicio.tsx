'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { montarEscena } from '@/movimiento/transicionAlProyecto'

/**
 * Wraps the hero for the scroll-driven transition to the featured project: on desktop,
 * scrolling down plays it to the end by itself (and scrolling back up, backwards) while the
 * hero folds away and the next view grows out of the "Ver el proyecto" button
 * (transicionAlProyecto.ts). On a phone or with reduced
 * motion the wrapper does nothing.
 */
export function EscenaInicio({ children }: { children: ReactNode }) {
  const contenedor = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const nodo = contenedor.current
    if (!nodo) return
    return montarEscena(nodo)
  }, [])
  return (
    <div ref={contenedor} className="escena-inicio">
      <div className="escena-pin">{children}</div>
    </div>
  )
}
