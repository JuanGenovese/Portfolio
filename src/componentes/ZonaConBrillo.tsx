'use client'

import { useRef, type ReactNode } from 'react'
import estilos from './Inicio.module.css'

/**
 * A section with a soft light that follows the mouse. It writes CSS variables on the
 * light layer once per frame, so React does not re-render on every mouse move.
 */
export function ZonaConBrillo({ id, children }: { id: string; children: ReactNode }) {
  const brillo = useRef<HTMLDivElement>(null)
  const cuadro = useRef(0)

  function mover(evento: React.MouseEvent<HTMLElement>) {
    const caja = evento.currentTarget.getBoundingClientRect()
    const x = evento.clientX - caja.left
    const y = evento.clientY - caja.top
    cancelAnimationFrame(cuadro.current)
    cuadro.current = requestAnimationFrame(() => {
      brillo.current?.style.setProperty('--mx', `${x}px`)
      brillo.current?.style.setProperty('--my', `${y}px`)
    })
  }

  function salir() {
    cancelAnimationFrame(cuadro.current)
    brillo.current?.style.removeProperty('--mx')
    brillo.current?.style.removeProperty('--my')
  }

  return (
    <section
      id={id}
      className={`pantalla ${estilos.inicio}`}
      onMouseMove={mover}
      onMouseLeave={salir}
    >
      <div aria-hidden="true" className={estilos.puntos} />
      <div aria-hidden="true" className={`derivar ${estilos.manchaAzul}`} />
      <div
        aria-hidden="true"
        className={`derivar ${estilos.manchaCian}`}
        style={{ '--duracion': '22s', '--sentido': 'reverse' } as React.CSSProperties}
      />
      <div aria-hidden="true" ref={brillo} className={estilos.brillo} data-testid="brillo" />
      {children}
    </section>
  )
}
