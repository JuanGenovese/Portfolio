'use client'

import { useEffect, useRef } from 'react'
import estilos from './BrilloDelMouse.module.css'

/**
 * A soft light that follows the mouse over its parent (which must be positioned: the light
 * covers it). It listens on the parent and writes CSS variables on its own layer once per
 * frame, so nothing re-renders on every move. Only with a mouse (CSS). `className` can set
 * the light's color and size (--color-brillo, --tamano-brillo).
 */
export function BrilloDelMouse({ className = '' }: { className?: string }) {
  const brillo = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const capa = brillo.current
    const zona = capa?.parentElement
    if (!capa || !zona) return
    let cuadro = 0

    const mover = (evento: MouseEvent) => {
      const caja = zona.getBoundingClientRect()
      const x = evento.clientX - caja.left
      const y = evento.clientY - caja.top
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => {
        capa.style.setProperty('--mx', `${x}px`)
        capa.style.setProperty('--my', `${y}px`)
      })
    }
    const salir = () => {
      cancelAnimationFrame(cuadro)
      capa.style.removeProperty('--mx')
      capa.style.removeProperty('--my')
    }

    zona.addEventListener('mousemove', mover)
    zona.addEventListener('mouseleave', salir)
    return () => {
      zona.removeEventListener('mousemove', mover)
      zona.removeEventListener('mouseleave', salir)
      salir()
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      ref={brillo}
      className={`${estilos.brillo} ${className}`}
      data-testid="brillo"
    />
  )
}
