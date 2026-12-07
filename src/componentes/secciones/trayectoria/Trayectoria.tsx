'use client'

import { useEffect, useRef, useState } from 'react'
import {
  coincide,
  EXPERIENCIA,
  FORMACION,
  PROYECTOS_PERSONALES,
  TECNOLOGIAS,
  type Tecnologia,
} from '@/contenido/trayectoria'
import { ID } from '@/movimiento/marcas'
import { Revelar } from '@/componentes/ui/Revelar'
import estilos from './Trayectoria.module.css'

/**
 * How tall the header is while it stays on top (0 on a phone, where it scrolls away),
 * written to `--alto-encabezado` so sticky bars sit right under it.
 */
function useAltoDelEncabezado() {
  const [alto, setAlto] = useState(0)
  useEffect(() => {
    const encabezado = document.querySelector('header')
    if (!encabezado) return
    const medir = () => {
      const fijo = getComputedStyle(encabezado).position === 'sticky'
      const valor = fijo ? encabezado.getBoundingClientRect().height : 0
      document.documentElement.style.setProperty('--alto-encabezado', `${valor}px`)
      setAlto(valor)
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(encabezado)
    window.addEventListener('resize', medir)
    return () => {
      observador.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [])
  return alto
}

/**
 * Personal projects and experience share one technology filter, as in the canvas. The
 * filter sticks under the header while you scroll through these two sections only, so you
 * can change it without scrolling back up.
 */
export function Trayectoria() {
  const [elegida, setElegida] = useState<Tecnologia>('Todas')
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({ muni: true })
  const [conFormacion, setConFormacion] = useState(false)
  const [pegada, setPegada] = useState(false)
  const marca = useRef<HTMLDivElement>(null)
  const alto = useAltoDelEncabezado()
  const opacidad = (etiquetas: readonly Tecnologia[]) => (coincide(etiquetas, elegida) ? 1 : 0.25)

  // On a phone every role starts closed, to keep the screen light (DESIGN.md §9).
  useEffect(() => {
    if (window.matchMedia?.('(max-width: 767px)').matches) queueMicrotask(() => setAbiertos({}))
  }, [])

  // A 1px mark right above the bar: once it goes under the header, the bar is stuck.
  useEffect(() => {
    const nodo = marca.current
    if (!nodo || !('IntersectionObserver' in window)) return
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada) setPegada(!entrada.isIntersecting && entrada.boundingClientRect.top < alto + 1)
      },
      { rootMargin: `-${alto + 1}px 0px 0px 0px` },
    )
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [alto])

  return (
    // On a phone personal projects and experience share one screen, without the filter.
    <div className={`pantalla ${estilos.tramo}`}>
      <Revelar id={ID.proyectos} className={`contenedor ${estilos.proyectos}`}>
        <div className={estilos.titulos}>
          <h2 className={`titulo ${estilos.h2}`}>
            Proyectos personales<span className="solo-escritorio"> y experiencia</span>
          </h2>
          <p className={`solo-escritorio ${estilos.ayuda}`}>
            Elegí una tecnología y te muestro dónde la usé.
          </p>
        </div>
      </Revelar>

      <div ref={marca} aria-hidden="true" className={`solo-escritorio ${estilos.marca}`} />
      <div className={`solo-escritorio ${estilos.barra}`} data-pegada={pegada}>
        <Revelar className="contenedor">
          <div role="group" aria-label="Filtrar por tecnología" className={estilos.filtro}>
            {TECNOLOGIAS.map((tecnologia) => (
              <button
                key={tecnologia}
                type="button"
                aria-pressed={tecnologia === elegida}
                className={estilos.chip}
                onClick={() => setElegida(tecnologia)}
              >
                {tecnologia}
              </button>
            ))}
          </div>
        </Revelar>
      </div>

      <Revelar className="contenedor">
        <ul className={estilos.lista}>
          {PROYECTOS_PERSONALES.map((proyecto) => (
            <li
              key={proyecto.nombre}
              className={estilos.proyecto}
              style={{ opacity: opacidad(proyecto.etiquetas) }}
            >
              <div className={estilos.encabezadoProyecto}>
                <h3 className={estilos.nombre}>{proyecto.nombre}</h3>
                <p className={`solo-movil ${estilos.resumenCorto}`}>{proyecto.resumenCorto}</p>
              </div>
              <a
                href={proyecto.repositorio}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver repositorio de ${proyecto.nombre}`}
                className={`solo-movil ${estilos.irAlRepo}`}
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </a>
              <p className={`solo-escritorio ${estilos.descripcion}`}>{proyecto.descripcion}</p>
              <div className={`solo-escritorio ${estilos.stack}`}>
                <p>{proyecto.stack}</p>
                <a
                  href={proyecto.repositorio}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver repositorio de ${proyecto.nombre}`}
                  className={estilos.repo}
                >
                  Ver repositorio <span aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </Revelar>

      <Revelar id="experiencia" className={`contenedor ${estilos.experiencia}`}>
        <div className={estilos.columnaTitulo}>
          <h2 className={`titulo ${estilos.h2}`}>Experiencia</h2>
          <p className={`solo-escritorio ${estilos.ayuda}`}>
            Abrí cada puesto para ver el detalle.
          </p>
        </div>
        <div className={estilos.linea}>
          <div aria-hidden="true" className={estilos.trazo} />
          <ol className={estilos.puestos}>
            {EXPERIENCIA.map((puesto) => {
              const abierto = !!abiertos[puesto.clave]
              const idDetalle = `detalle-${puesto.clave}`
              return (
                <li
                  key={puesto.clave}
                  className={estilos.puesto}
                  style={{ opacity: opacidad(puesto.etiquetas) }}
                >
                  <span
                    aria-hidden="true"
                    className={`${estilos.nodo} ${puesto.actual ? `latir ${estilos.nodoActual}` : ''}`}
                    data-orden={puesto.clave}
                  />
                  <button
                    type="button"
                    aria-expanded={abierto}
                    aria-controls={idDetalle}
                    className={estilos.cabeceraPuesto}
                    onClick={() =>
                      setAbiertos((actuales) => ({ ...actuales, [puesto.clave]: !abierto }))
                    }
                  >
                    <span className={estilos.columna}>
                      <span className={estilos.periodo}>
                        {puesto.actual && (
                          <span
                            aria-hidden="true"
                            className={`solo-movil latir ${estilos.puntoActual}`}
                          />
                        )}
                        {puesto.periodo}
                        {puesto.actual && <span className={estilos.actual}>Actual</span>}
                      </span>
                      <span className={estilos.lugar}>{puesto.lugar}</span>
                    </span>
                    <svg
                      aria-hidden="true"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--texto-2)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={estilos.flecha}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  <div
                    id={idDetalle}
                    aria-hidden={!abierto}
                    inert={!abierto}
                    className={estilos.desplegable}
                    data-abierto={abierto}
                  >
                    <div className={estilos.recorte}>
                      <div className={estilos.detalle}>
                        <p className={estilos.rol}>{puesto.rol}</p>
                        {puesto.descripcion && (
                          <p className={estilos.descripcionPuesto}>{puesto.descripcion}</p>
                        )}
                        <ul className={estilos.logros}>
                          {puesto.logros.map((logro) => (
                            <li key={logro}>{logro}</li>
                          ))}
                        </ul>
                        <p className={estilos.stackPuesto}>{puesto.stack}</p>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
          <div className={`solo-escritorio ${estilos.formacion}`}>
            {FORMACION.map(({ titulo, lugar }) => (
              <p key={titulo}>
                <strong>{titulo}</strong>, {lugar}
              </p>
            ))}
          </div>

          {/* Phone: education folds too, as the last row of the list. */}
          <div className={`solo-movil ${estilos.formacionMovil}`}>
            <button
              type="button"
              aria-expanded={conFormacion}
              aria-controls="formacion-movil"
              className={estilos.cabeceraPuesto}
              onClick={() => setConFormacion((actual) => !actual)}
            >
              <span className={estilos.tituloFormacion}>Formación</span>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--texto-2)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={estilos.flecha}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div
              id="formacion-movil"
              aria-hidden={!conFormacion}
              inert={!conFormacion}
              className={estilos.desplegable}
              data-abierto={conFormacion}
            >
              <div className={estilos.recorte}>
                <ul className={estilos.listaFormacion}>
                  {FORMACION.map(({ titulo, lugar }) => (
                    <li key={titulo}>
                      <strong>{titulo}</strong>, {lugar}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Revelar>
    </div>
  )
}
