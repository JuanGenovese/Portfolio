'use client'

import { useState } from 'react'
import estilos from './Demo.module.css'
import {
  alternarAlta,
  deposito,
  detalleMbta,
  ENTIDADES_MBTA,
  MBTA_INICIAL,
  puedeAlternar,
  puedeVincular,
  registroMbta,
  vincular,
  vinculoActivo,
  type Beneficiario,
  type ClaveMbta,
} from './logica'
import { PanelDeDemo, Registro } from './PanelDeDemo'

const CLAVES: readonly ClaveMbta[] = ['B1', 'B2', 'TA']
const BENEFICIARIOS: readonly Beneficiario[] = ['B1', 'B2']

export function DemoMbta() {
  const [estado, setEstado] = useState(MBTA_INICIAL)
  const activo = vinculoActivo(estado)

  return (
    <PanelDeDemo titulo="Altas, bajas y vínculos" base={440}>
      <ul className={estilos.lista} data-junta="true">
        {CLAVES.map((clave) => {
          const alta = estado.activos[clave]
          const vinculada = clave === 'TA' ? estado.vinculo !== null : estado.vinculo === clave
          const { id } = ENTIDADES_MBTA[clave]
          return (
            <li
              key={clave}
              className={`${estilos.fila} ${estilos.entidad}`}
              data-alta={alta}
              data-vinculo={vinculada ? (activo ? 'activo' : 'inactivo') : undefined}
            >
              <span className={estilos.columna}>
                {/* The account keeps its code in mono; people show their name. */}
                <span className={clave === 'TA' ? estilos.mono : estilos.nombre}>{id}</span>
                <span className={estilos.chico}>{detalleMbta(estado, clave)}</span>
              </span>
              <span className={estilos.acciones}>
                <span className={estilos.chip} data-color={alta ? 'ok' : 'error'}>
                  {alta ? 'Activo' : 'Baja'}
                </span>
                <button
                  type="button"
                  className={estilos.boton}
                  disabled={!puedeAlternar(estado, clave)}
                  onClick={() => setEstado((actual) => alternarAlta(actual, clave))}
                >
                  {alta ? 'Dar de baja' : 'Dar de alta'} <span className="solo-lectores">{id}</span>
                </button>
              </span>
            </li>
          )
        })}
      </ul>

      <div className={estilos.vincular}>
        <p className={`${estilos.texto} ${estilos.vincularEtiqueta}`}>
          Vincular la cuenta TA-0031 con:
        </p>
        {BENEFICIARIOS.map((beneficiario) => {
          const elegido = estado.vinculo === beneficiario
          return (
            <button
              key={beneficiario}
              type="button"
              className={estilos.boton}
              aria-pressed={elegido}
              disabled={!puedeVincular(estado, beneficiario)}
              onClick={() => setEstado((actual) => vincular(actual, beneficiario))}
            >
              {ENTIDADES_MBTA[beneficiario].id}
              {elegido && (ENTIDADES_MBTA[beneficiario].femenino ? ' (vinculada)' : ' (vinculado)')}
            </button>
          )
        })}
      </div>

      <p className={`${estilos.texto} ${estilos.deposito}`}>{deposito(estado)}</p>

      <div className={estilos.pie}>
        <div className={estilos.pieRegistro}>
          <Registro>{registroMbta(estado)}</Registro>
        </div>
        <button
          type="button"
          className={`${estilos.boton} ${estilos.reiniciar}`}
          onClick={() => setEstado(MBTA_INICIAL)}
        >
          Reiniciar demo
        </button>
      </div>
    </PanelDeDemo>
  )
}
