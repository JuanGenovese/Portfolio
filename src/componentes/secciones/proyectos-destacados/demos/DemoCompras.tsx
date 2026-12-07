'use client'

import { useState } from 'react'
import estilos from './Demo.module.css'
import {
  adjudicar,
  DOCUMENTOS,
  DOCUMENTOS_INICIALES,
  porcentajeDeDocumentos,
  PROVEEDORES,
  registroDeDocumentos,
  registroDeSubasta,
  RENGLONES,
  type Proveedor,
} from './logica'
import { PanelDeDemo, Registro } from './PanelDeDemo'

type Modalidad = 'directa' | 'subasta'

const MODALIDADES: readonly { valor: Modalidad; nombre: string }[] = [
  { valor: 'directa', nombre: 'Contratación directa' },
  { valor: 'subasta', nombre: 'Subasta por renglones' },
]

export function DemoCompras() {
  const [modalidad, setModalidad] = useState<Modalidad>('directa')
  const [subidos, setSubidos] = useState(DOCUMENTOS_INICIALES)
  const [adjudicados, setAdjudicados] = useState<readonly (Proveedor | null)[]>([null, null, null])

  return (
    <PanelDeDemo titulo="Modalidad" base={460}>
      <div
        role="group"
        aria-label="Modalidad de contratación"
        style={{ display: 'flex', background: 'var(--oscuro-3)', padding: 4, gap: 4 }}
      >
        {MODALIDADES.map(({ valor, nombre }) => {
          const elegida = valor === modalidad
          return (
            <button
              key={valor}
              type="button"
              aria-pressed={elegida}
              onClick={() => setModalidad(valor)}
              style={{
                flex: '1 1 0',
                minHeight: 44,
                padding: '8px 10px',
                border: 0,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                background: elegida
                  ? 'linear-gradient(90deg, var(--azul), var(--azul-2))'
                  : 'transparent',
                color: elegida ? '#FFFFFF' : 'var(--oscuro-texto-3)',
                transition: 'background .3s ease, color .3s ease',
              }}
            >
              {nombre}
            </button>
          )
        })}
      </div>

      {modalidad === 'directa' ? (
        <div
          key="directa"
          className="aparecer"
          style={
            {
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              '--duracion': '0.35s',
            } as React.CSSProperties
          }
        >
          <p className={estilos.texto}>Postulación a: desarrollo de un software a medida</p>
          <ul className={estilos.lista} data-junta="true">
            {DOCUMENTOS.map((documento, i) => {
              const subido = subidos[i]
              return (
                <li
                  key={documento}
                  className={estilos.fila}
                  style={{ padding: '8px 8px 8px 14px', flexWrap: 'nowrap' }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: 14,
                      color: subido ? 'var(--oscuro-texto)' : 'var(--oscuro-texto-3)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className={estilos.punto}
                      style={{ background: subido ? 'var(--ok)' : '#3A4560' }}
                    />
                    {documento}
                  </span>
                  <button
                    type="button"
                    className={estilos.boton}
                    style={{
                      padding: '6px 12px',
                      borderColor: subido ? undefined : 'var(--azul-2)',
                    }}
                    onClick={() =>
                      setSubidos((actuales) => actuales.map((s, j) => (j === i ? !s : s)))
                    }
                  >
                    {subido ? 'Quitar' : 'Subir'} <span className="solo-lectores">{documento}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div
            className={estilos.barra}
            role="progressbar"
            aria-label="Documentación presentada"
            aria-valuenow={porcentajeDeDocumentos(subidos)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={estilos.relleno}
              style={{
                width: `${porcentajeDeDocumentos(subidos)}%`,
                background: 'linear-gradient(90deg, var(--azul), var(--azul-2), #7FD4FF)',
              }}
            />
          </div>
          <Registro>{registroDeDocumentos(subidos)}</Registro>
        </div>
      ) : (
        <div
          key="subasta"
          className="aparecer"
          style={
            {
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              '--duracion': '0.35s',
            } as React.CSSProperties
          }
        >
          <p className={estilos.texto}>Obra: autopista con peaje, subastada por renglones</p>
          <ul className={estilos.lista} data-junta="true">
            {RENGLONES.map((renglon, i) => {
              const proveedor = adjudicados[i]
              return (
                <li
                  key={renglon}
                  className={estilos.fila}
                  style={{
                    padding: '10px 12px 10px 14px',
                    borderColor: proveedor ? 'var(--ok)' : undefined,
                  }}
                >
                  <span className={estilos.columna}>
                    <span style={{ fontSize: 12, color: 'var(--oscuro-texto-3)' }}>
                      Renglón {i + 1}
                    </span>
                    <span style={{ fontSize: 14, color: 'var(--oscuro-texto)' }}>{renglon}</span>
                    <span
                      style={{
                        fontSize: 12,
                        color: proveedor ? '#7FD9A8' : 'var(--oscuro-texto-3)',
                      }}
                    >
                      {proveedor ? `Adjudicado a ${proveedor}` : 'Sin adjudicar'}
                    </span>
                  </span>
                  <span
                    role="group"
                    aria-label={`Adjudicar el renglón ${i + 1}`}
                    style={{ display: 'inline-flex', gap: 6 }}
                  >
                    {PROVEEDORES.map((opcion) => {
                      const elegido = proveedor === opcion
                      return (
                        <button
                          key={opcion}
                          type="button"
                          className={estilos.boton}
                          aria-pressed={elegido}
                          onClick={() =>
                            setAdjudicados((actuales) => adjudicar(actuales, i, opcion))
                          }
                          style={{
                            padding: '6px 10px',
                            background: elegido ? 'rgba(46,158,106,0.22)' : undefined,
                            borderColor: elegido ? 'var(--ok)' : undefined,
                          }}
                        >
                          {opcion}
                        </button>
                      )
                    })}
                  </span>
                </li>
              )
            })}
          </ul>
          <Registro>{registroDeSubasta(adjudicados)}</Registro>
        </div>
      )}
    </PanelDeDemo>
  )
}
