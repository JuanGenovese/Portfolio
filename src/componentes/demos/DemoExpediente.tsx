'use client'

import { useState } from 'react'
import estilos from './Demo.module.css'
import { AREAS, estadoDeArea, registroDelExpediente, siguienteArea } from './logica'
import { PanelDeDemo, Registro } from './PanelDeDemo'

const COLOR_DEL_PUNTO = { listo: '#2E9E6A', 'en curso': '#7FD4FF', pendiente: '#3A4560' }

export function DemoExpediente() {
  const [actual, setActual] = useState(1)

  return (
    <PanelDeDemo titulo="Probalo acá" base={380}>
      <ol className={estilos.lista}>
        {AREAS.map((area, i) => {
          const estado = estadoDeArea(i, actual)
          const enCurso = estado === 'en curso'
          return (
            <li
              key={area}
              className={estilos.fila}
              aria-current={enCurso ? 'step' : undefined}
              style={{
                padding: '14px 16px',
                flexWrap: 'nowrap',
                background: enCurso ? 'rgba(76,111,224,0.20)' : undefined,
                borderColor: enCurso ? 'var(--azul-2)' : undefined,
                color: i <= actual ? '#E9ECF2' : '#7F8AA0',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span
                  aria-hidden="true"
                  className={`${estilos.punto} ${enCurso ? 'latir' : ''}`}
                  style={
                    {
                      background: COLOR_DEL_PUNTO[estado],
                      '--duracion': '1.6s',
                    } as React.CSSProperties
                  }
                />
                {area}
              </span>
              <span style={{ fontSize: 13 }}>{estado}</span>
            </li>
          )
        })}
      </ol>
      <Registro>{registroDelExpediente(actual)}</Registro>
      <button
        type="button"
        className={`btn esquina ${estilos.principal}`}
        onClick={() => setActual(siguienteArea)}
      >
        {actual < AREAS.length - 1 ? 'Pasar a la siguiente área' : 'Volver a empezar'}
      </button>
    </PanelDeDemo>
  )
}
