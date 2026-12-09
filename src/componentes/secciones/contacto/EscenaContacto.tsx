'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { montarEscenaContacto } from '@/movimiento/escenaContacto'

/**
 * The stage of the contact block. On desktop with motion allowed, scrolling on from the
 * block pins it, grows it to fill the screen and moves its text and buttons into one
 * centered column (escenaContacto.ts). On a phone or with reduced motion it is a plain div.
 */
export function EscenaContacto({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const escenario = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const nodo = escenario.current
    if (!nodo) return
    return montarEscenaContacto(nodo)
  }, [])
  return (
    <div ref={escenario} className={className}>
      {children}
    </div>
  )
}
