'use client'

import { useSyncExternalStore } from 'react'
import { TEMA_PRINCIPAL, alCambiarElTema, aplicarTema, temaActual } from '@/tema/tema'
import estilos from './Encabezado.module.css'

/** The theme on <html>. On the server it is the main theme; on the client it follows <html>. */
function useTema() {
  return useSyncExternalStore(alCambiarElTema, temaActual, () => TEMA_PRINCIPAL)
}

/** Phone menu: the theme as two named options instead of an icon. */
export function SelectorDeTemaMovil() {
  const tema = useTema()
  return (
    <div className={estilos.temaMovil}>
      <span className={estilos.temaEtiqueta} id="tema-movil">
        Tema
      </span>
      <div role="group" aria-labelledby="tema-movil" className={estilos.temaOpciones}>
        {(['oscuro', 'claro'] as const).map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={tema === opcion}
            className={estilos.temaOpcion}
            onClick={() => aplicarTema(opcion)}
          >
            {opcion === 'oscuro' ? 'Oscuro' : 'Claro'}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Sun and moon switch in the header (desktop). */
export function SelectorDeTema() {
  const tema = useTema()
  const oscuro = tema === 'oscuro'

  return (
    <button
      type="button"
      className={estilos.tema}
      aria-pressed={oscuro}
      aria-label="Modo oscuro"
      title={oscuro ? 'Pasar a modo claro' : 'Pasar a modo oscuro'}
      onClick={() => aplicarTema(oscuro ? 'claro' : 'oscuro')}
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
        {oscuro ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  )
}
