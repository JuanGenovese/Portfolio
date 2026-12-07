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

function Barra({ nombre, valor, degrade }: { nombre: string; valor: number; degrade: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div
        className={estilos.texto}
        style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}
      >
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
        <div className={estilos.relleno} style={{ width: `${valor}%`, background: degrade }} />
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {PROYECTOS_DE_LA_DEMO.map((p, i) => (
          <button
            key={p.nombre}
            type="button"
            className={estilos.boton}
            aria-pressed={i === elegido}
            onClick={() => setElegido(i)}
            style={{
              minHeight: 44,
              padding: '10px 14px',
              fontSize: 14,
              textAlign: 'left',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              background: i === elegido ? 'rgba(76,111,224,0.18)' : 'var(--oscuro-2)',
              borderColor: i === elegido ? 'var(--azul-2)' : 'transparent',
            }}
          >
            <span>{p.nombre}</span>
            <span className={estilos.chip} data-color={COLOR[estados[i]!]}>
              {estados[i]}
            </span>
          </button>
        ))}
      </div>

      <div
        style={{
          padding: 16,
          background: 'var(--oscuro-3)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <Barra
          nombre="Avance"
          valor={proyecto.avance}
          degrade="linear-gradient(90deg, var(--azul), var(--azul-2))"
        />
        <Barra
          nombre="Presupuesto ejecutado"
          valor={proyecto.presupuesto}
          degrade="linear-gradient(90deg, #2E9E8A, #7FD4FF)"
        />
        <p className={estilos.chico}>
          Última novedad: <span style={{ color: 'var(--oscuro-texto)' }}>{proyecto.novedad}</span>
        </p>
      </div>

      <div
        role="group"
        aria-label="Decisión sobre el proyecto"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
      >
        {DECISIONES.map(({ estado, boton }) => (
          <button
            key={estado}
            type="button"
            className={estilos.boton}
            aria-pressed={estados[elegido] === estado}
            onClick={() => decidir(estado)}
            style={{ minHeight: 44, padding: '10px 16px', fontSize: 14, fontWeight: 600 }}
          >
            {boton}
          </button>
        ))}
      </div>
      <Registro>{registro ?? 'Elegí un proyecto y tomá una decisión.'}</Registro>
    </PanelDeDemo>
  )
}
