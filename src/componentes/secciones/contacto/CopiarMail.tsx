'use client'

import { useEffect, useRef, useState } from 'react'
import { Icono } from '@/componentes/ui/Icono'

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
        <Icono tamano={18} stroke={copiado ? '#7FD9A8' : 'currentColor'}>
          {copiado ? <path d="M5 12l5 5 9-10" /> : <path d="M9 9h11v11H9zM5 15V4h11" />}
        </Icono>
      </button>
      <span aria-live="polite" className="solo-lectores">
        {copiado ? 'Mail copiado.' : estado === 'error' ? 'No se pudo copiar el mail.' : ''}
      </span>
    </>
  )
}
