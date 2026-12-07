'use client'

import { reiniciarConCarga } from '@/movimiento/cargaInicial'

/**
 * End of the page: a reload icon that starts everything over, with the loading screen and
 * from the top (cargaInicial.ts). A link to #inicio underneath, so without JavaScript it
 * still takes you back up.
 */
export function BotonReiniciar({ className }: { className?: string }) {
  return (
    <a
      href="#inicio"
      className={className}
      aria-label="Volver a empezar desde el inicio"
      title="Volver a empezar"
      onClick={(evento) => {
        evento.preventDefault()
        reiniciarConCarga()
      }}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 11a8 8 0 1 0-2.3 5.7" />
        <path d="M20 4v7h-7" />
      </svg>
    </a>
  )
}
