'use client'

import type { ReactNode } from 'react'
import { marcaDeTransicion } from '@/movimiento/marcas'
import { irAlProyecto, puedeAnimar } from '@/movimiento/transicionAlProyecto'

/**
 * "Ver el proyecto destacado": on desktop it scrolls to the section slowly, so the
 * scroll-driven transition plays (see EscenaInicio). On a phone, with reduced motion or with
 * a modifier key it is a plain link to the section.
 */
export function BotonVerProyecto({
  href,
  className,
  children,
}: {
  href: `#${string}`
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      className={className}
      {...marcaDeTransicion('ver-proyecto')}
      onClick={(evento) => {
        if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return
        if (!puedeAnimar()) return
        evento.preventDefault()
        irAlProyecto(evento.currentTarget)
      }}
    >
      {children}
    </a>
  )
}
