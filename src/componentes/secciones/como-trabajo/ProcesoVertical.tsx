'use client'

import { useId } from 'react'
import { ETAPAS, SUBTITULO_PROCESO } from '@/contenido/sitio'
import estilos from './ProcesoVertical.module.css'
import { useCicloDeEtapas } from './useCicloDeEtapas'

/**
 * "Cómo trabajo" on a phone: the four stages run down the screen as a timeline, so the
 * section fills the tall screen instead of floating in the middle. The open stage shows its
 * text and the bar that moves the cycle on (useCicloDeEtapas); tapping a stage opens it and
 * stops the cycle.
 */
export function ProcesoVertical({ id }: { id: string }) {
  const { activa, pausar, elegir, barra } = useCicloDeEtapas()
  const base = useId()

  return (
    <section
      id={id}
      className={`pantalla ${estilos.seccion}`}
      aria-labelledby={`${base}-titulo`}
      onFocus={() => pausar(true)}
    >
      <div className={estilos.cabecera}>
        <h2 id={`${base}-titulo`} className={`titulo ${estilos.titulo}`}>
          Cómo trabajo
        </h2>
        <p className={estilos.subtitulo}>{SUBTITULO_PROCESO}</p>
      </div>

      <ol className={estilos.pasos}>
        {ETAPAS.map((etapa, i) => {
          const abierta = i === activa
          const estado = abierta ? 'activa' : i < activa ? 'hecha' : 'pendiente'
          const idDetalle = `${base}-etapa-${i}`
          return (
            <li key={etapa.nombre} className={estilos.paso} data-estado={estado}>
              {i < ETAPAS.length - 1 && <span aria-hidden="true" className={estilos.riel} />}
              <button
                type="button"
                aria-expanded={abierta}
                aria-controls={idDetalle}
                className={estilos.boton}
                onClick={() => elegir(i)}
              >
                <span aria-hidden="true" className={estilos.numero}>
                  {etapa.numero}
                </span>
                <span className={estilos.nombre}>{etapa.nombre}</span>
              </button>
              <div
                id={idDetalle}
                aria-hidden={!abierta}
                inert={!abierta}
                className={estilos.desplegable}
                data-abierto={abierta}
              >
                <div className={estilos.recorte}>
                  <p className={estilos.descripcion}>{etapa.descripcion}</p>
                  <span aria-hidden="true" className={estilos.pista}>
                    {abierta && (
                      <span
                        // A new key restarts the fill on every stage change.
                        key={activa}
                        className={`llenar ${estilos.llenado}`}
                        data-testid="barra-vertical"
                        {...barra}
                      />
                    )}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
