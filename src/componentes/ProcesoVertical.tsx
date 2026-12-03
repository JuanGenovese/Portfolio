'use client'

import { useId, useState } from 'react'
import { ETAPAS, SEGUNDOS_POR_ETAPA } from '@/contenido/sitio'
import estilos from './ProcesoVertical.module.css'

/**
 * "Cómo trabajo" on a phone (DESIGN.md §9): the four stages run down the screen as a
 * timeline, so the section fills the tall screen instead of floating in the middle. The open
 * stage shows its text and a bar that fills; when the bar ends the next stage opens. Tapping
 * a stage opens it and stops the cycle; with reduced motion there is no bar, so it stays.
 */
export function ProcesoVertical({ id }: { id: string }) {
  const [activa, setActiva] = useState(0)
  const [enPausa, setEnPausa] = useState(false)
  const base = useId()

  return (
    <section
      id={id}
      className={`pantalla ${estilos.seccion}`}
      aria-labelledby={`${base}-titulo`}
      onFocus={() => setEnPausa(true)}
    >
      <div className={estilos.cabecera}>
        <h2 id={`${base}-titulo`} className={`titulo ${estilos.titulo}`}>
          Cómo trabajo
        </h2>
        <p className={estilos.subtitulo}>Spec-Driven Development con agentes de IA</p>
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
                onClick={() => {
                  setActiva(i)
                  setEnPausa(true)
                }}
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
                        style={{
                          animationDuration: `${SEGUNDOS_POR_ETAPA}s`,
                          animationPlayState: enPausa ? 'paused' : 'running',
                        }}
                        onAnimationEnd={() => setActiva((actual) => (actual + 1) % ETAPAS.length)}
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
