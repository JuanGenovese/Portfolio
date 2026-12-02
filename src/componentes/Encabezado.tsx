'use client'

import { useEffect, useRef, useState } from 'react'
import { NAVEGACION, URL_DEL_CV } from '@/contenido/sitio'
import estilos from './Encabezado.module.css'
import { SelectorDeTema } from './SelectorDeTema'

/**
 * Fixed header. On a phone the links fold into a hamburger menu that drops under the bar;
 * it closes on a link, on Escape, on a tap outside, or when the screen grows to desktop.
 */
export function Encabezado() {
  const [abierto, setAbierto] = useState(false)
  const boton = useRef<HTMLButtonElement>(null)
  const barra = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const conTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setAbierto(false)
        boton.current?.focus()
      }
    }
    const afuera = (evento: PointerEvent) => {
      if (!barra.current?.contains(evento.target as Node)) setAbierto(false)
    }
    const escritorio = window.matchMedia?.('(min-width: 768px)')
    const alCrecer = () => escritorio?.matches && setAbierto(false)
    document.addEventListener('keydown', conTecla)
    document.addEventListener('pointerdown', afuera)
    escritorio?.addEventListener('change', alCrecer)
    return () => {
      document.removeEventListener('keydown', conTecla)
      document.removeEventListener('pointerdown', afuera)
      escritorio?.removeEventListener('change', alCrecer)
    }
  }, [abierto])

  const cerrar = () => setAbierto(false)

  return (
    <header className={estilos.encabezado}>
      <div ref={barra} className={`contenedor ${estilos.barra}`}>
        <a href="#inicio" className={estilos.marca} onClick={cerrar}>
          <span aria-hidden="true" className={`esquina ${estilos.logo}`} />
          Juan Cruz Genovese
        </a>

        <button
          ref={boton}
          type="button"
          className={estilos.hamburguesa}
          aria-expanded={abierto}
          aria-controls="menu-principal"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((actual) => !actual)}
        >
          <span aria-hidden="true" className={estilos.lineas} />
        </button>

        <nav
          id="menu-principal"
          aria-label="Secciones"
          className={estilos.nav}
          data-abierto={abierto}
        >
          {NAVEGACION.map((link) => (
            <a key={link.href} href={link.href} className={estilos.link} onClick={cerrar}>
              {link.texto}
            </a>
          ))}
          <a href={URL_DEL_CV} download className={`btn esquina ${estilos.cv}`} onClick={cerrar}>
            Descargar CV
          </a>
        </nav>

        <SelectorDeTema />
      </div>
    </header>
  )
}
