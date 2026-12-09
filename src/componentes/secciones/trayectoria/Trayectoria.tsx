'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  coincide,
  EXPERIENCIA,
  FORMACION,
  PROYECTOS_PERSONALES,
  TECNOLOGIAS,
  type Puesto,
  type Tecnologia,
} from '@/contenido/trayectoria'
import { FlechaAbajo } from '@/componentes/ui/FlechaAbajo'
import { Revelar } from '@/componentes/ui/Revelar'
import { coincide as coincideLaConsulta, CONSULTA } from '@/movimiento/entorno'
import { ID } from '@/movimiento/marcas'
import estilos from './Trayectoria.module.css'

/** A row that opens and closes smoothly: a button on top, `children` folded under it. */
function Desplegable({
  id,
  abierto,
  alAlternar,
  cabecera,
  children,
}: {
  id: string
  abierto: boolean
  alAlternar: () => void
  /** What the button shows, left of the chevron. */
  cabecera: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        className={estilos.cabecera}
        onClick={alAlternar}
      >
        {cabecera}
        <FlechaAbajo grosor={2} className={estilos.flecha} />
      </button>
      <div
        id={id}
        aria-hidden={!abierto}
        inert={!abierto}
        className={estilos.desplegable}
        data-abierto={abierto}
      >
        <div className={estilos.recorte}>{children}</div>
      </div>
    </>
  )
}

/** Whether the phone layout applies. On the server, and without matchMedia, it does not. */
function useEsMovil() {
  return useSyncExternalStore(
    (avisar) => {
      const consulta = window.matchMedia?.(CONSULTA.movil)
      consulta?.addEventListener('change', avisar)
      return () => consulta?.removeEventListener('change', avisar)
    },
    () => coincideLaConsulta(CONSULTA.movil),
    () => false,
  )
}

/**
 * Personal projects and experience share one technology filter. The filter sticks under the
 * header while you scroll through these two sections only, so you can change it without
 * scrolling back up.
 */
export function Trayectoria() {
  const [elegida, setElegida] = useState<Tecnologia>('Todas')
  /** The roles opened or closed by hand; the rest keep their default. */
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({})
  const [conFormacion, setConFormacion] = useState(false)
  const [pegada, setPegada] = useState(false)
  const marca = useRef<HTMLDivElement>(null)
  const esMovil = useEsMovil()
  const opacidad = (etiquetas: readonly Tecnologia[]) => (coincide(etiquetas, elegida) ? 1 : 0.25)
  // The latest role starts open; on a phone every role starts closed, to keep it light.
  const estaAbierto = (puesto: Puesto) =>
    abiertos[puesto.clave] ?? (!esMovil && puesto === EXPERIENCIA[0])

  // A 1px mark right above the bar, raised by the header's height (CSS): once it leaves the
  // top of the screen, the bar has gone under the header and is stuck.
  useEffect(() => {
    const nodo = marca.current
    if (!nodo || !('IntersectionObserver' in window)) return
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada) setPegada(!entrada.isIntersecting && entrada.boundingClientRect.top < 0)
    })
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [])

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

      <Revelar id={ID.experiencia} className={`contenedor ${estilos.experiencia}`}>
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
              const abierto = estaAbierto(puesto)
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
                  <Desplegable
                    id={`detalle-${puesto.clave}`}
                    abierto={abierto}
                    alAlternar={() =>
                      setAbiertos((actuales) => ({ ...actuales, [puesto.clave]: !abierto }))
                    }
                    cabecera={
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
                    }
                  >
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
                  </Desplegable>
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
            <Desplegable
              id="formacion-movil"
              abierto={conFormacion}
              alAlternar={() => setConFormacion((actual) => !actual)}
              cabecera={<span className={estilos.tituloFormacion}>Formación</span>}
            >
              <ul className={estilos.listaFormacion}>
                {FORMACION.map(({ titulo, lugar }) => (
                  <li key={titulo}>
                    <strong>{titulo}</strong>, {lugar}
                  </li>
                ))}
              </ul>
            </Desplegable>
          </div>
        </div>
      </Revelar>
    </div>
  )
}
