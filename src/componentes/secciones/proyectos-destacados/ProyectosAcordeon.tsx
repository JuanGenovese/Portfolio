'use client'

import { useId, useState } from 'react'
import { PROYECTOS_DESTACADOS, type ClaveDeProyecto } from '@/contenido/proyectos'
import estilos from './ProyectosAcordeon.module.css'

/**
 * Phone version of the featured project (DESIGN.md §9): a list of the four parts, one open
 * at a time. A closed row shows the name and one line; an open one adds the description and
 * the stack, and the demo opens only when asked for.
 */
export function ProyectosAcordeon({
  demos,
}: {
  demos: Record<ClaveDeProyecto, () => React.JSX.Element>
}) {
  const [abierto, setAbierto] = useState<ClaveDeProyecto | null>(null)
  const [conDemo, setConDemo] = useState<Partial<Record<ClaveDeProyecto, boolean>>>({})
  const base = useId()

  return (
    <ul className={estilos.lista}>
      {PROYECTOS_DESTACADOS.map((proyecto) => {
        const estaAbierto = abierto === proyecto.clave
        const muestraDemo = estaAbierto && !!conDemo[proyecto.clave]
        const Demo = demos[proyecto.clave]
        const idDetalle = `${base}-${proyecto.clave}`
        return (
          <li key={proyecto.clave} className={estilos.item}>
            <button
              type="button"
              aria-expanded={estaAbierto}
              aria-controls={idDetalle}
              className={estilos.fila}
              onClick={() => setAbierto(estaAbierto ? null : proyecto.clave)}
            >
              <span className={estilos.textos}>
                <span className={estilos.nombre}>{proyecto.titulo}</span>
                <span className={estilos.resumen}>{proyecto.resumenCorto}</span>
              </span>
              <svg
                aria-hidden="true"
                className={estilos.flecha}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {estaAbierto && (
              <div id={idDetalle} className={`aparecer ${estilos.detalle}`}>
                <p className={estilos.etiqueta}>{proyecto.etiqueta}</p>
                <p className={estilos.descripcion}>{proyecto.descripcion}</p>
                <p className={estilos.stack}>{proyecto.stack.join(' · ')}</p>
                <button
                  type="button"
                  aria-expanded={muestraDemo}
                  className={estilos.probar}
                  onClick={() =>
                    setConDemo((actual) => ({ ...actual, [proyecto.clave]: !muestraDemo }))
                  }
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
                    <path d="M8 5l11 7-11 7z" />
                  </svg>
                  {muestraDemo ? 'Ocultar la demo' : 'Probar la demo'}
                </button>
                {/* A plain box, so the demo card is not a flex item of the column. */}
                {muestraDemo && (
                  <div className={`aparecer ${estilos.demo}`}>
                    <Demo />
                  </div>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
