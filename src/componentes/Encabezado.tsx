'use client'

import { useEffect, useRef, useState } from 'react'
import { NAVEGACION, NAVEGACION_MOVIL, NOMBRE_DEL_CV, URL_DEL_CV } from '@/contenido/sitio'
import { marcaDeTransicion } from '@/movimiento/marcas'
import estilos from './Encabezado.module.css'
import { SelectorDeTema, SelectorDeTemaMovil } from './SelectorDeTema'

/**
 * Fixed header. On a phone the bar keeps the brand, a CV shortcut and the hamburger; the
 * menu opens over the whole screen with the sections, the theme and the CV. It closes on a
 * link, on Escape, on a tap outside the bar, or when the screen grows to desktop, and the
 * page behind it does not scroll while it is open.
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
    const desborde = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // The menu covers the page: Tab must not reach what is hidden behind it.
    const detras = [...document.querySelectorAll('main, footer')]
    detras.forEach((nodo) => nodo.setAttribute('inert', ''))
    document.addEventListener('keydown', conTecla)
    document.addEventListener('pointerdown', afuera)
    escritorio?.addEventListener('change', alCrecer)
    return () => {
      detras.forEach((nodo) => nodo.removeAttribute('inert'))
      document.body.style.overflow = desborde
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

        <a
          href={URL_DEL_CV}
          download={NOMBRE_DEL_CV}
          aria-label="Descargar CV"
          className={`solo-movil ${estilos.cvMovil}`}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          CV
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
            <a
              key={link.href}
              href={link.href}
              className={`solo-escritorio ${estilos.link}`}
              onClick={cerrar}
            >
              {link.texto}
            </a>
          ))}
          {NAVEGACION_MOVIL.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`solo-movil ${estilos.linkMovil}`}
              onClick={cerrar}
            >
              {link.texto}
            </a>
          ))}
          <a
            href={URL_DEL_CV}
            download={NOMBRE_DEL_CV}
            className={`btn esquina solo-escritorio ${estilos.cv}`}
            {...marcaDeTransicion('cv-destino')}
            onClick={cerrar}
          >
            Descargar CV
          </a>
          <div className={`solo-movil ${estilos.pieDelMenu}`}>
            <SelectorDeTemaMovil />
            <a
              href={URL_DEL_CV}
              download={NOMBRE_DEL_CV}
              className={`btn esquina ${estilos.cvGrande}`}
              onClick={cerrar}
            >
              Descargar CV
            </a>
          </div>
        </nav>

        <SelectorDeTema />
      </div>
    </header>
  )
}
