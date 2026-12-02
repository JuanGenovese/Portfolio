import type { CSSProperties, ReactNode } from 'react'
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
    <div className={`esquina ${estilos.borde}`} style={{ '--base': `${base}px` } as CSSProperties}>
      <div className={`esquina ${estilos.panel}`}>
        <div className={estilos.cabecera}>
          <p className={estilos.titulo}>{titulo}</p>
          <p className={estilos.aviso}>Demo ilustrativa</p>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Registro({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className={estilos.registro}>
      {children}
    </p>
  )
}
