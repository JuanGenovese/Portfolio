'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { CONSULTA } from '@/movimiento/entorno'
import estilos from './Tarjeta3D.module.css'

/** How thick the card is, in px. One slice per px: from the side they read as a solid edge. */
const GROSOR = 12
const CAPAS = Array.from({ length: GROSOR }, (_, i) => i + 1)

/**
 * A card with a little thickness, like a thin slab, that leans toward the mouse on its three
 * axes: X and Y follow the pointer, and it rises toward you on Z (with a slight turn on Z).
 * The edge shows at rest too (see .canto). The angles are small: the front face always
 * shows. Only with a mouse and motion allowed; on touch screens and with reduced motion it
 * keeps its volume and stays still. On a phone it steps aside
 * (`display: contents`) and the card lays out exactly as before.
 */
export function Tarjeta3D({
  corte,
  grados = 7,
  reposo = { x: 0, y: 0 },
  tono = 'tema',
  className = '',
  style,
  children,
}: {
  /** The card's cut corner in px, so the edge slices share its shape. */
  corte: number
  /** Most it leans on X and Y with the mouse, in degrees, on top of the rest tilt. */
  grados?: number
  /** Tilt at rest, in degrees: x leans the top away, y turns the left side toward you. */
  reposo?: { x: number; y: number }
  /** 'oscuro' for cards that sit on a dark background in both themes. */
  tono?: 'tema' | 'oscuro'
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const envoltura = useRef<HTMLDivElement>(null)
  const { x: reposoX, y: reposoY } = reposo

  useEffect(() => {
    const nodo = envoltura.current
    if (!nodo) return
    const conMouse = window.matchMedia?.(CONSULTA.conMouse)
    const sinMovimiento = window.matchMedia?.(CONSULTA.menosMovimiento)
    let cuadro = 0

    const poner = (x: number, y: number, activa: boolean) => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => {
        // x and y go from -0.5 to 0.5, with the card's center at 0.
        nodo.style.setProperty('--rx', `${(reposoX - y * 2 * grados).toFixed(2)}deg`)
        nodo.style.setProperty('--ry', `${(reposoY + x * 2 * grados).toFixed(2)}deg`)
        nodo.style.setProperty('--rz', `${(x * y * 4).toFixed(2)}deg`)
        nodo.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
        nodo.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
        // The shadow slides away from the side that rises.
        nodo.style.setProperty('--sx', `${(-x * 28).toFixed(1)}px`)
        nodo.style.setProperty('--sy', `${(-y * 28).toFixed(1)}px`)
        nodo.dataset.activa = String(activa)
      })
    }

    const alMover = (evento: PointerEvent) => {
      if (!conMouse?.matches || sinMovimiento?.matches || evento.pointerType !== 'mouse') return
      const caja = nodo.getBoundingClientRect()
      poner(
        (evento.clientX - caja.left) / caja.width - 0.5,
        (evento.clientY - caja.top) / caja.height - 0.5,
        true,
      )
    }
    const alSalir = () => poner(0, 0, false)

    nodo.addEventListener('pointermove', alMover)
    nodo.addEventListener('pointerleave', alSalir)
    return () => {
      cancelAnimationFrame(cuadro)
      nodo.removeEventListener('pointermove', alMover)
      nodo.removeEventListener('pointerleave', alSalir)
    }
  }, [grados, reposoX, reposoY])

  return (
    <div
      ref={envoltura}
      className={`${estilos.envoltura} ${tono === 'oscuro' ? estilos.oscuro : ''} ${className}`}
      style={
        {
          ...style,
          '--corte-3d': `${corte}px`,
          '--rx': `${reposoX}deg`,
          '--ry': `${reposoY}deg`,
          '--grosor': `${GROSOR}px`,
        } as CSSProperties
      }
      data-activa="false"
    >
      <div className={estilos.cuerpo}>
        <div aria-hidden="true" className={estilos.sombra} />
        {CAPAS.map((capa) => (
          <div
            key={capa}
            aria-hidden="true"
            className={`esquina ${estilos.canto}`}
            style={{ '--capa': capa } as CSSProperties}
          />
        ))}
        <div className={estilos.cara}>{children}</div>
        <div aria-hidden="true" className={`esquina ${estilos.brillo}`} />
      </div>
    </div>
  )
}
