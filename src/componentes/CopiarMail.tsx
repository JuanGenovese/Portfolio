'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Copies the email on a phone, where a mailto link may open an app the visitor does not
 * use. It says so out loud (aria-live) and goes back to the copy icon after a moment.
 */
export function CopiarMail({ email, className }: { email: string; className?: string }) {
  const [estado, setEstado] = useState<'listo' | 'copiado' | 'error'>('listo')
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(espera.current), [])

  async function copiar() {
    clearTimeout(espera.current)
    try {
      await navigator.clipboard.writeText(email)
      setEstado('copiado')
      espera.current = setTimeout(() => setEstado('listo'), 2200)
    } catch {
      setEstado('error')
    }
  }

  const copiado = estado === 'copiado'

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={copiado ? 'Mail copiado' : 'Copiar el mail'}
        onClick={copiar}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke={copiado ? '#7FD9A8' : 'currentColor'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {copiado ? <path d="M5 12l5 5 9-10" /> : <path d="M9 9h11v11H9zM5 15V4h11" />}
        </svg>
      </button>
      <span aria-live="polite" className="solo-lectores">
        {copiado ? 'Mail copiado.' : estado === 'error' ? 'No se pudo copiar el mail.' : ''}
      </span>
    </>
  )
}
