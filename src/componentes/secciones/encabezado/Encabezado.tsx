'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { NAVEGACION, NAVEGACION_MOVIL, NOMBRE_DEL_CV, URL_DEL_CV } from '@/contenido/sitio'
import { CONSULTA } from '@/movimiento/entorno'
import { marcaDeTransicion } from '@/movimiento/marcas'
import estilos from './Encabezado.module.css'
import { SelectorDeTema, SelectorDeTemaMovil } from './SelectorDeTema'

/**
 * Publishes how tall the header is while it stays on top (0 on a phone, where it scrolls
 * away) as `--alto-encabezado`, so sticky bars elsewhere sit right under it.
 */
function usePublicarAlto(encabezado: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const nodo = encabezado.current
    if (!nodo) return
    const raiz = document.documentElement
    const medir = () => {
      const fijo = getComputedStyle(nodo).position === 'sticky'
      raiz.style.setProperty(
        '--alto-encabezado',
        `${fijo ? nodo.getBoundingClientRect().height : 0}px`,
      )
    }
    medir()
    // Its own changes too (the font coming in); without ResizeObserver, the window's.
    const observador = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir)
    observador?.observe(nodo)
    window.addEventListener('resize', medir)
    return () => {
      observador?.disconnect()
      window.removeEventListener('resize', medir)
      raiz.style.removeProperty('--alto-encabezado')
    }
  }, [encabezado])
}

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
  const encabezado = useRef<HTMLElement>(null)
  usePublicarAlto(encabezado)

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
    const escritorio = window.matchMedia?.(CONSULTA.escritorio)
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
    <header ref={encabezado} className={estilos.encabezado}>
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
