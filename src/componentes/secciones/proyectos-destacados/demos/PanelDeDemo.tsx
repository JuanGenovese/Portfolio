import type { CSSProperties, ReactNode } from 'react'
import { Tarjeta3D } from '@/componentes/ui/Tarjeta3D'
import estilos from './Demo.module.css'

/** The gradient-bordered card every demo lives in, labelled "Demo ilustrativa". */
export function PanelDeDemo({
  titulo,
  base,
  children,
}: {
  titulo: string
  /** flex-basis of the card, as in the canvas (380 to 460px). */
  base: number
  children: ReactNode
}) {
  return (
    <Tarjeta3D
      corte={22}
      tono="oscuro"
      className={estilos.envoltura3d}
      style={{ '--base': `${base}px` } as CSSProperties}
    >
      <div className={`esquina ${estilos.borde}`}>
        <div className={`esquina ${estilos.panel}`}>
          <div className={estilos.cabecera}>
            <p className={estilos.titulo}>{titulo}</p>
            <p className={estilos.aviso}>Demo ilustrativa</p>
          </div>
          {children}
        </div>
      </div>
    </Tarjeta3D>
  )
}

export function Registro({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className={estilos.registro}>
      {children}
    </p>
  )
}
