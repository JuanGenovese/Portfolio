'use client'

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import {
  PROYECTO_DESTACADO,
  PROYECTOS_DESTACADOS,
  type ClaveDeProyecto,
} from '@/contenido/proyectos'
import { DemoCompras } from './demos/DemoCompras'
import { DemoExpediente } from './demos/DemoExpediente'
import { DemoMbta } from './demos/DemoMbta'
import { DemoProyectos } from './demos/DemoProyectos'
import {
  DURACION_CAMBIO,
  despedirPanel,
  montarPestanasConScroll,
  type Sentido,
} from '@/movimiento/pestanasConScroll'
import { BrilloDelMouse } from '@/componentes/ui/BrilloDelMouse'
import { pestanaDeTecla } from '@/componentes/ui/teclasDePestanas'
import { ancla, ID, MARCA_DE_PESTANAS, marcaDeSalida } from '@/movimiento/marcas'
import { ProyectosAcordeon } from './ProyectosAcordeon'
import estilos from './ProyectosDestacados.module.css'
import { Revelar } from '@/componentes/ui/Revelar'

/** "A, B y C.": a stack as one sentence. */
const LISTA = new Intl.ListFormat('es', { type: 'conjunction' })
const enUnaLinea = (stack: readonly string[]) => `${LISTA.format(stack)}.`

const DEMOS: Record<ClaveDeProyecto, ComponentType> = {
  expediente: DemoExpediente,
  mbta: DemoMbta,
  proyectos: DemoProyectos,
  compras: DemoCompras,
}

export function ProyectosDestacados() {
  const [{ activo, sentido }, setEstado] = useState<{ activo: number; sentido?: Sentido }>({
    activo: 0,
  })
  const pestanas = useRef<(HTMLButtonElement | null)[]>([])
  const escena = useRef<HTMLDivElement>(null)
  const scroll = useRef<ReturnType<typeof montarPestanasConScroll> | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  /**
   * The project on screen, the one source of truth: the scroll reads it from here, and only
   * `mostrar` changes it (together with the state, which is what renders).
   */
  const actual = useRef(0)
  /** Until when the panels' slide plays (in every desktop layout, pinned or not). */
  const deslizandoHasta = useRef(0)
  const base = useId()
  const proyecto = PROYECTOS_DESTACADOS[activo]!
  const Demo = DEMOS[proyecto.clave]

  /** The old project slides out one way while the new one slides in from the other. */
  const mostrar = useCallback((indice: number) => {
    const antes = actual.current
    if (indice === antes) return
    const sentido: Sentido = indice > antes ? 'adelante' : 'atras'
    // Only a change that animates holds the next one back.
    if (despedirPanel(panel.current, sentido)) {
      deslizandoHasta.current = performance.now() + DURACION_CAMBIO
    }
    actual.current = indice
    setEstado({ activo: indice, sentido })
  }, [])

  /**
   * Chosen by hand (click or keys). Ignored while a change plays (the panels' slide, or the
   * scroll held by a change or the way out to the next view), so a change never stays
   * halfway. Otherwise it shows the project and the scroll follows, so the next scroll goes
   * on from here. Returns whether that project is on screen now.
   */
  const elegir = useCallback(
    (indice: number) => {
      if (indice === actual.current) return true
      const ocupado = performance.now() < deslizandoHasta.current || !!scroll.current?.ocupado()
      if (ocupado) return false
      mostrar(indice)
      scroll.current?.seguir(indice)
      return true
    },
    [mostrar],
  )

  // Desktop: the section stays pinned and the scroll walks through the tabs.
  useEffect(() => {
    const nodo = escena.current
    if (!nodo) return
    const montado = montarPestanasConScroll(nodo, {
      cantidad: PROYECTOS_DESTACADOS.length,
      activo: () => actual.current,
      mostrar,
      // After the last project, the scroll goes on to "Proyectos personales y experiencia".
      siguiente: ancla(ID.proyectos),
    })
    scroll.current = montado
    return () => {
      montado.desmontar()
      scroll.current = null
    }
  }, [mostrar])

  function conTeclado(evento: KeyboardEvent<HTMLButtonElement>) {
    const destino = pestanaDeTecla(evento.key, activo, PROYECTOS_DESTACADOS.length)
    if (destino === undefined) return
    evento.preventDefault()
    if (elegir(destino)) pestanas.current[destino]?.focus()
  }

  return (
    <div ref={escena} className="escena-proyectos">
      <section id={ID.proyectoDestacado} className={`pantalla ${estilos.seccion}`}>
        <div aria-hidden="true" className={estilos.grilla} />
        <BrilloDelMouse />

        <Revelar className={`contenedor ${estilos.contenido}`}>
          <div className={estilos.cabecera}>
            <h2 className={`titulo ${estilos.h2}`} {...marcaDeSalida('izquierda', 0)}>
              Proyecto destacado
            </h2>
            {/* Phone: one line each, then the list. */}
            <div className={`solo-movil ${estilos.presentacionMovil}`}>
              <p className={estilos.intro}>
                <strong>{PROYECTO_DESTACADO.nombre}.</strong> {PROYECTO_DESTACADO.bajadaCorta}
              </p>
              <p className={estilos.avisoMovil}>
                <span aria-hidden="true" className={`latir ${estilos.puntoAviso}`} />
                {PROYECTO_DESTACADO.avisoCorto}
              </p>
            </div>
            <div className={`solo-movil ${estilos.acordeon}`}>
              <ProyectosAcordeon demos={DEMOS} />
            </div>

            {/* marcaDeSalida: what slides out, and which way, on the way to the next view. */}
            <div className={`solo-escritorio ${estilos.presentacion}`}>
              <p className={estilos.intro} {...marcaDeSalida('izquierda', 1)}>
                <strong>{PROYECTO_DESTACADO.nombre}.</strong> {PROYECTO_DESTACADO.descripcion}
              </p>
              <p className={estilos.aviso} {...marcaDeSalida('derecha', 0)}>
                <span aria-hidden="true" className={`latir ${estilos.puntoAviso}`} />
                {PROYECTO_DESTACADO.aviso}
              </p>
            </div>
            <div
              role="tablist"
              aria-label={`Partes de ${PROYECTO_DESTACADO.nombre}`}
              className={`solo-escritorio ${estilos.pestanas}`}
              data-sentido={sentido}
              {...MARCA_DE_PESTANAS}
            >
              {PROYECTOS_DESTACADOS.map((p, i) => (
                <button
                  key={p.clave}
                  ref={(nodo) => {
                    pestanas.current[i] = nodo
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-${p.clave}`}
                  aria-selected={i === activo}
                  aria-controls={`${base}-panel`}
                  tabIndex={i === activo ? 0 : -1}
                  className={estilos.pestana}
                  onClick={() => elegir(i)}
                  onKeyDown={conTeclado}
                >
                  {p.pestana}
                  <span aria-hidden="true" className={estilos.subrayado} />
                </button>
              ))}
            </div>
          </div>

          <div
            key={proyecto.clave}
            ref={panel}
            role="tabpanel"
            id={`${base}-panel`}
            aria-labelledby={`${base}-${proyecto.clave}`}
            className={`aparecer solo-escritorio ${estilos.panel}`}
            data-sentido={sentido}
            style={
              {
                // It comes in as the old one goes, and ends with the change.
                '--duracion': `${DURACION_CAMBIO * 0.8}ms`,
                '--retraso': `${DURACION_CAMBIO * 0.2}ms`,
              } as CSSProperties
            }
          >
            <div className={estilos.info} data-angosta={!proyecto.principal}>
              {/* The label goes with the title, the stack with the description. */}
              <p className={estilos.etiqueta} {...marcaDeSalida('izquierda', 2)}>
                {proyecto.etiqueta}
              </p>
              <h3 className={`titulo ${estilos.h3}`} {...marcaDeSalida('izquierda', 2)}>
                {proyecto.titulo}
              </h3>
              <p className={estilos.descripcion} {...marcaDeSalida('izquierda', 3)}>
                {proyecto.descripcion}
              </p>
              {proyecto.principal ? (
                <ul
                  className={estilos.stack}
                  aria-label="Tecnologías"
                  {...marcaDeSalida('izquierda', 3)}
                >
                  {proyecto.stack.map((tecnologia) => (
                    <li key={tecnologia}>{tecnologia}</li>
                  ))}
                </ul>
              ) : (
                <p className={estilos.resumen} {...marcaDeSalida('izquierda', 3)}>
                  {enUnaLinea(proyecto.stack)}
                </p>
              )}
            </div>
            <Demo />
          </div>
        </Revelar>
      </section>
    </div>
  )
}
