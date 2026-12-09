'use client'

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ETAPAS, SEGUNDOS_POR_ETAPA, STACK_ACTUAL, SUBTITULO_PROCESO } from '@/contenido/sitio'
import { ID } from '@/movimiento/marcas'
import estilos from './ProcesoCard.module.css'
import { Tarjeta3D } from '@/componentes/ui/Tarjeta3D'

/**
 * "Cómo trabajo": four stages that move on by themselves. The fill animation of the
 * active bar is the clock: when it ends, the next stage comes. Pausing the bar pauses the
 * card, and with reduced motion there is no animation, so it stays still.
 */
export function ProcesoCard() {
  const [activa, setActiva] = useState(0)
  const [enPausa, setEnPausa] = useState(false)
  const pestanas = useRef<(HTMLButtonElement | null)[]>([])
  const base = useId()

  function elegir(indice: number, { enfocar = false } = {}) {
    setActiva(indice)
    setEnPausa(true)
    if (enfocar) pestanas.current[indice]?.focus()
  }

  function conTeclado(evento: KeyboardEvent<HTMLButtonElement>) {
    const ultima = ETAPAS.length - 1
    const destino = {
      ArrowRight: activa === ultima ? 0 : activa + 1,
      ArrowLeft: activa === 0 ? ultima : activa - 1,
      Home: 0,
      End: ultima,
    }[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    elegir(destino, { enfocar: true })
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
        onMouseEnter={() => setEnPausa(true)}
        onMouseLeave={() => setEnPausa(false)}
        onFocus={() => setEnPausa(true)}
        onBlur={(evento) => {
          if (!evento.currentTarget.contains(evento.relatedTarget)) setEnPausa(false)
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
                        style={{
                          animationDuration: `${SEGUNDOS_POR_ETAPA}s`,
                          animationPlayState: enPausa ? 'paused' : 'running',
                        }}
                        onAnimationEnd={() => setActiva((actual) => (actual + 1) % ETAPAS.length)}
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
