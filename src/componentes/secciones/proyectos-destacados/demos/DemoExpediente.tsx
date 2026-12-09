'use client'

import { useState } from 'react'
import estilos from './Demo.module.css'
import { AREAS, estadoDeArea, registroDelExpediente, siguienteArea } from './logica'
import { PanelDeDemo, Registro } from './PanelDeDemo'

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
              className={`${estilos.fila} ${estilos.area}`}
              data-estado={estado}
              aria-current={enCurso ? 'step' : undefined}
            >
              <span className={estilos.areaNombre}>
                <span aria-hidden="true" className={`${estilos.punto} ${enCurso ? 'latir' : ''}`} />
                {area}
              </span>
              <span className={estilos.areaEstado}>{estado}</span>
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
