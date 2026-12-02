import type { CSSProperties } from 'react'
import { URL_DEL_CV } from '@/contenido/sitio'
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
            Juan Cruz Genovese, desarrollador Full Stack en Córdoba
          </p>
          <h1 className={`titulo aparecer ${estilos.h1}`} style={entrada(0.15)}>
            <span className={estilos.renglon}>Entiendo el negocio.</span>
            <span className={`${estilos.renglon} ${estilos.degrade}`}>
              Construyo el sistema que lo resuelve.
            </span>
          </h1>
          <div className={estilos.bajada}>
            <p className={`aparecer ${estilos.lead}`} style={entrada(0.28)}>
              Relevo lo que necesita el cliente, lo bajo a una solución clara y la llevo de punta a
              punta: base de datos, API e interfaz. Hoy lo hago en Ciudad Inteligente, en la
              Municipalidad de Córdoba.
            </p>
            <div className={`aparecer ${estilos.botones}`} style={entrada(0.4)}>
              <a href={URL_DEL_CV} download className={`btn esquina ${estilos.primario}`}>
                Descargar CV
              </a>
              <a href="#proyecto-destacado" className={`btn ${estilos.secundario}`}>
                Ver el proyecto destacado
              </a>
            </div>
          </div>
          <div className={estilos.proceso}>
            <ProcesoCard />
          </div>
        </div>
      </div>
    </ZonaConBrillo>
  )
}
