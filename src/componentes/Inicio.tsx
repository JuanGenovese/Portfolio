import type { CSSProperties } from 'react'
import { NOMBRE_DEL_CV, URL_DEL_CV } from '@/contenido/sitio'
import { ancla, ID, marcaDeTransicion } from '@/movimiento/marcas'
import { BotonVerProyecto } from './BotonVerProyecto'
import estilos from './Inicio.module.css'
import { ProcesoCard } from './ProcesoCard'
import { ZonaConBrillo } from './ZonaConBrillo'

/** Staggered entrance of the hero (DESIGN.md §6). */
const entrada = (retraso: number, duracion = 0.8) =>
  ({ '--retraso': `${retraso}s`, '--duracion': `${duracion}s` }) as CSSProperties

export function Inicio() {
  return (
    <ZonaConBrillo id="inicio">
      <div className={`contenedor ${estilos.contenido}`}>
        <div className={estilos.texto}>
          <p className={`aparecer ${estilos.linea}`} style={entrada(0.05, 0.7)}>
            <span aria-hidden="true" className={`latir ${estilos.punto}`} />
            {/* One flex item, so the gap does not split it. On a phone the name is in the bar. */}
            <span>
              <span className="solo-escritorio">Juan Cruz Genovese, desarrollador </span>
              Full Stack en Córdoba
            </span>
          </p>
          <h1
            className={`titulo aparecer ${estilos.h1}`}
            style={entrada(0.15)}
            {...marcaDeTransicion('titulo')}
          >
            <span className={estilos.renglon}>Entiendo el negocio.</span>
            <span className={`${estilos.renglon} ${estilos.degrade}`}>
              Construyo el sistema que lo resuelve.
            </span>
          </h1>
          <div className={estilos.bajada}>
            <p
              className={`aparecer ${estilos.lead}`}
              style={entrada(0.28)}
              {...marcaDeTransicion('bajada')}
            >
              <span className="solo-escritorio">
                Relevo lo que necesita el cliente, lo bajo a una solución clara y la llevo de punta
                a punta: base de datos, API e interfaz. Hoy lo hago en Ciudad Inteligente, en la
                Municipalidad de Córdoba, donde migré el backend de MBTA de PHP a FastAPI y construí
                desde cero la plataforma de Gestión de proyectos.
              </span>
              <span className="solo-movil">
                Relevo lo que necesita el cliente y lo llevo de punta a punta: base de datos, API e
                interfaz.
              </span>
            </p>
            <div className={`aparecer ${estilos.botones}`} style={entrada(0.4)}>
              <a
                href={URL_DEL_CV}
                download={NOMBRE_DEL_CV}
                className={`btn esquina ${estilos.primario}`}
                {...marcaDeTransicion('cv')}
              >
                Descargar CV (PDF)
              </a>
              <BotonVerProyecto
                href={ancla(ID.proyectoDestacado)}
                className={`btn ${estilos.secundario}`}
              >
                Ver el proyecto<span className="solo-escritorio">&nbsp;destacado</span>
                <svg
                  aria-hidden="true"
                  className="solo-movil"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
              </BotonVerProyecto>
            </div>
          </div>
          {/* On a phone "Cómo trabajo" is a screen of its own, after the featured project. */}
          <div className={`solo-escritorio ${estilos.proceso}`}>
            <ProcesoCard />
          </div>
        </div>
      </div>
      <a
        href={ancla(ID.proyectoDestacado)}
        aria-label="Bajar al proyecto destacado"
        className={`solo-movil empujar ${estilos.seguir}`}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>
    </ZonaConBrillo>
  )
}
