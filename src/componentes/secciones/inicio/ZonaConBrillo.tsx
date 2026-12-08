import type { ReactNode } from 'react'
import { BrilloDelMouse } from '@/componentes/ui/BrilloDelMouse'
import estilos from './Inicio.module.css'

/** The hero's section: dots and a light that follows the mouse. */
export function ZonaConBrillo({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className={`pantalla ${estilos.inicio}`}>
      <div aria-hidden="true" className={estilos.puntos} />
      <BrilloDelMouse />
      {children}
    </section>
  )
}
