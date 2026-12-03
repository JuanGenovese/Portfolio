'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import {
  PROYECTO_DESTACADO,
  PROYECTOS_DESTACADOS,
  type ClaveDeProyecto,
} from '@/contenido/proyectos'
import { DemoCompras } from './demos/DemoCompras'
import { DemoExpediente } from './demos/DemoExpediente'
import { DemoMbta } from './demos/DemoMbta'
import { DemoProyectos } from './demos/DemoProyectos'
import { ProyectosAcordeon } from './ProyectosAcordeon'
import estilos from './ProyectosDestacados.module.css'
import { Revelar } from './Revelar'

const DEMOS: Record<ClaveDeProyecto, () => React.JSX.Element> = {
  expediente: DemoExpediente,
  mbta: DemoMbta,
  proyectos: DemoProyectos,
  compras: DemoCompras,
}

export function ProyectosDestacados() {
  const [activo, setActivo] = useState(0)
  const pestanas = useRef<(HTMLButtonElement | null)[]>([])
  const base = useId()
  const proyecto = PROYECTOS_DESTACADOS[activo]!
  const Demo = DEMOS[proyecto.clave]

  function conTeclado(evento: KeyboardEvent<HTMLButtonElement>) {
    const ultimo = PROYECTOS_DESTACADOS.length - 1
    const destino = {
      ArrowRight: activo === ultimo ? 0 : activo + 1,
      ArrowLeft: activo === 0 ? ultimo : activo - 1,
      Home: 0,
      End: ultimo,
    }[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    setActivo(destino)
    pestanas.current[destino]?.focus()
  }

  return (
    <section id="proyecto-destacado" className={`pantalla ${estilos.seccion}`}>
      <div aria-hidden="true" className={estilos.grilla} />
      <div aria-hidden="true" className={`derivar ${estilos.mancha}`} />
      <div aria-hidden="true" className={`destello ${estilos.linea}`} />

      <Revelar className={`contenedor ${estilos.contenido}`}>
        <div className={estilos.cabecera}>
          <h2 className={`titulo ${estilos.h2}`}>Proyecto destacado</h2>
          {/* Phone: one line each, then the list (DESIGN.md §9). */}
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

          <div className={`solo-escritorio ${estilos.presentacion}`}>
            <p className={estilos.intro}>
              <strong>{PROYECTO_DESTACADO.nombre}.</strong> {PROYECTO_DESTACADO.descripcion}
            </p>
            <p className={estilos.aviso}>
              <span aria-hidden="true" className={`latir ${estilos.puntoAviso}`} />
              {PROYECTO_DESTACADO.aviso}
            </p>
          </div>
          <div
            role="tablist"
            aria-label={`Partes de ${PROYECTO_DESTACADO.nombre}`}
            className={`solo-escritorio ${estilos.pestanas}`}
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
                onClick={() => setActivo(i)}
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
          role="tabpanel"
          id={`${base}-panel`}
          aria-labelledby={`${base}-${proyecto.clave}`}
          className={`aparecer solo-escritorio ${estilos.panel}`}
          style={{ '--duracion': '0.5s' } as React.CSSProperties}
        >
          <div className={estilos.info} data-angosta={proyecto.clave !== 'expediente'}>
            <p className={estilos.etiqueta}>{proyecto.etiqueta}</p>
            <h3 className={`titulo ${estilos.h3}`}>{proyecto.titulo}</h3>
            <p className={estilos.descripcion}>{proyecto.descripcion}</p>
            {proyecto.resumen ? (
              <p className={estilos.resumen}>{proyecto.resumen}</p>
            ) : (
              <ul className={estilos.stack} aria-label="Tecnologías">
                {proyecto.stack.map((tecnologia) => (
                  <li key={tecnologia}>{tecnologia}</li>
                ))}
              </ul>
            )}
          </div>
          <Demo />
        </div>
      </Revelar>
    </section>
  )
}
