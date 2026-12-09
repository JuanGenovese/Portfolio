'use client'

import { useId, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { useCicloDeEtapas } from '@/componentes/secciones/como-trabajo/useCicloDeEtapas'
import { pestanaDeTecla } from '@/componentes/ui/teclasDePestanas'
import { Tarjeta3D } from '@/componentes/ui/Tarjeta3D'
import { ETAPAS, STACK_ACTUAL, SUBTITULO_PROCESO } from '@/contenido/sitio'
import { ID } from '@/movimiento/marcas'
import estilos from './ProcesoCard.module.css'

/**
 * "Cómo trabajo" in the hero (desktop): the four stages as tabs that move on by themselves
 * (useCicloDeEtapas). Hovering or focusing the card pauses it.
 */
export function ProcesoCard() {
  const { activa, pausar, elegir, barra } = useCicloDeEtapas()
  const pestanas = useRef<(HTMLButtonElement | null)[]>([])
  const base = useId()

  function conTeclado(evento: KeyboardEvent<HTMLButtonElement>) {
    const destino = pestanaDeTecla(evento.key, activa, ETAPAS.length)
    if (destino === undefined) return
    evento.preventDefault()
    elegir(destino)
    pestanas.current[destino]?.focus()
  }

  return (
    <Tarjeta3D
      corte={28}
      grados={3}
      // The entrance runs on the whole card (face and edge), so the edge never shows alone.
      className={`aparecer ${estilos.envoltura3d}`}
      style={{ '--retraso': '0.5s', '--duracion': '0.9s' } as CSSProperties}
    >
      <div
        id={ID.comoTrabajo}
        className={`esquina ${estilos.borde}`}
        onMouseEnter={() => pausar(true)}
        onMouseLeave={() => pausar(false)}
        onFocus={() => pausar(true)}
        onBlur={(evento) => {
          if (!evento.currentTarget.contains(evento.relatedTarget)) pausar(false)
        }}
      >
        <div className={`esquina ${estilos.tarjeta}`}>
          <div className={estilos.cabecera}>
            <div>
              <h2 className={estilos.titulo}>Cómo trabajo</h2>
              <p className={estilos.subtitulo}>{SUBTITULO_PROCESO}</p>
            </div>
            <p className={estilos.ayuda} aria-hidden="true">
              Elegí una etapa
            </p>
          </div>

          <div role="tablist" aria-label="Etapas de un proyecto" className={estilos.etapas}>
            {ETAPAS.map((etapa, i) => {
              const esActiva = i === activa
              return (
                <button
                  key={etapa.nombre}
                  ref={(nodo) => {
                    pestanas.current[i] = nodo
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-pestana-${i}`}
                  aria-selected={esActiva}
                  aria-controls={`${base}-panel`}
                  tabIndex={esActiva ? 0 : -1}
                  className={estilos.etapa}
                  data-activa={esActiva}
                  onClick={() => elegir(i)}
                  onKeyDown={conTeclado}
                >
                  <span className={estilos.numero}>{etapa.numero}</span>
                  <span className={estilos.nombre}>{etapa.nombre}</span>
                  <span className={estilos.pista} aria-hidden="true">
                    {i < activa && <span className={estilos.hecha} />}
                    {esActiva && (
                      <span
                        // A new key restarts the fill on every stage change.
                        key={activa}
                        className={`llenar ${estilos.llenado}`}
                        data-testid="barra-activa"
                        {...barra}
                      />
                    )}
                  </span>
                </button>
              )
            })}
          </div>

          <p
            role="tabpanel"
            id={`${base}-panel`}
            aria-labelledby={`${base}-pestana-${activa}`}
            className={estilos.descripcion}
          >
            {ETAPAS[activa]!.descripcion}
          </p>

          <div className={estilos.stack}>
            <span className={estilos.etiqueta}>Stack actual</span>
            {STACK_ACTUAL.map((tecnologia) => (
              <span key={tecnologia} className={estilos.tecnologia}>
                {tecnologia}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Tarjeta3D>
  )
}
