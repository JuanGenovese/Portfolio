'use client'

import { useState } from 'react'
import estilos from './Demo.module.css'
import {
  DECISIONES,
  ESTADOS_INICIALES,
  PROYECTOS_DE_LA_DEMO,
  registroDeDecision,
  type EstadoDeProyecto,
} from './logica'
import { PanelDeDemo, Registro } from './PanelDeDemo'

const COLOR: Record<EstadoDeProyecto, string> = {
  Aprobado: 'ok',
  Desaprobado: 'error',
  'Stand by': 'aviso',
  'En revisión': 'info',
}

function Barra({ nombre, valor, relleno }: { nombre: string; valor: number; relleno?: string }) {
  return (
    <div className={estilos.metrica}>
      <div className={`${estilos.texto} ${estilos.metricaCabecera}`}>
        <span>{nombre}</span>
        <span>{valor}%</span>
      </div>
      <div
        className={estilos.barra}
        role="progressbar"
        aria-label={nombre}
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`${estilos.relleno} ${relleno}`} style={{ width: `${valor}%` }} />
      </div>
    </div>
  )
}

export function DemoProyectos() {
  const [estados, setEstados] = useState(ESTADOS_INICIALES)
  const [elegido, setElegido] = useState(0)
  const [registro, setRegistro] = useState<string | null>(null)
  const proyecto = PROYECTOS_DE_LA_DEMO[elegido]!

  function decidir(estado: EstadoDeProyecto) {
    setEstados((actuales) => actuales.map((e, i) => (i === elegido ? estado : e)))
    setRegistro(registroDeDecision(elegido, estado))
  }

  return (
    <PanelDeDemo titulo="Tablero del intendente" base={460}>
      <div className={estilos.proyectos}>
        {PROYECTOS_DE_LA_DEMO.map((p, i) => (
          <button
            key={p.nombre}
            type="button"
            className={estilos.proyecto}
            aria-pressed={i === elegido}
            onClick={() => setElegido(i)}
          >
            <span>{p.nombre}</span>
            <span className={estilos.chip} data-color={COLOR[estados[i]!]}>
              {estados[i]}
            </span>
          </button>
        ))}
      </div>

      <div className={estilos.metricas}>
        <Barra nombre="Avance" valor={proyecto.avance} relleno={estilos.rellenoAvance} />
        <Barra
          nombre="Presupuesto ejecutado"
          valor={proyecto.presupuesto}
          relleno={estilos.rellenoPresupuesto}
        />
        <p className={estilos.chico}>
          Última novedad: <span className={estilos.destacado}>{proyecto.novedad}</span>
        </p>
      </div>

      <div role="group" aria-label="Decisión sobre el proyecto" className={estilos.decisiones}>
        {DECISIONES.map(({ estado, boton }) => (
          <button
            key={estado}
            type="button"
            className={`${estilos.boton} ${estilos.decision}`}
            aria-pressed={estados[elegido] === estado}
            onClick={() => decidir(estado)}
          >
            {boton}
          </button>
        ))}
      </div>

      <Registro>{registro ?? 'Elegí un proyecto y tomá una decisión.'}</Registro>
    </PanelDeDemo>
  )
}
