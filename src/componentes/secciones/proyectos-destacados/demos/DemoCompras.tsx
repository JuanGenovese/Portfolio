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
  const porcentaje = porcentajeDeDocumentos(subidos)

  return (
    <PanelDeDemo titulo="Modalidad" base={460}>
      <div role="group" aria-label="Modalidad de contratación" className={estilos.modalidades}>
        {MODALIDADES.map(({ valor, nombre }) => (
          <button
            key={valor}
            type="button"
            className={estilos.modalidad}
            aria-pressed={valor === modalidad}
            onClick={() => setModalidad(valor)}
          >
            {nombre}
          </button>
        ))}
      </div>

      {modalidad === 'directa' ? (
        <div key="directa" className={`aparecer ${estilos.vista}`}>
          <p className={estilos.texto}>Postulación a: desarrollo de un software a medida</p>
          <ul className={estilos.lista} data-junta="true">
            {DOCUMENTOS.map((documento, i) => {
              const subido = !!subidos[i]
              return (
                <li
                  key={documento}
                  className={`${estilos.fila} ${estilos.documento}`}
                  data-subido={subido}
                >
                  <span className={estilos.nombreDocumento}>
                    <span aria-hidden="true" className={estilos.punto} />
                    {documento}
                  </span>
                  <button
                    type="button"
                    className={`${estilos.boton} ${estilos.subir}`}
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
            aria-valuenow={porcentaje}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`${estilos.relleno} ${estilos.rellenoDocumentos}`}
              style={{ width: `${porcentaje}%` }}
            />
          </div>
          <Registro>{registroDeDocumentos(subidos)}</Registro>
        </div>
      ) : (
        <div key="subasta" className={`aparecer ${estilos.vista}`}>
          <p className={estilos.texto}>Obra: autopista con peaje, subastada por renglones</p>
          <ul className={estilos.lista} data-junta="true">
            {RENGLONES.map((renglon, i) => {
              const proveedor = adjudicados[i]
              return (
                <li
                  key={renglon}
                  className={`${estilos.fila} ${estilos.renglon}`}
                  data-adjudicado={!!proveedor}
                >
                  <span className={estilos.columna}>
                    <span className={estilos.renglonNumero}>Renglón {i + 1}</span>
                    <span className={estilos.renglonNombre}>{renglon}</span>
                    <span className={estilos.adjudicacion}>
                      {proveedor ? `Adjudicado a ${proveedor}` : 'Sin adjudicar'}
                    </span>
                  </span>
                  <span
                    role="group"
                    aria-label={`Adjudicar el renglón ${i + 1}`}
                    className={estilos.proveedores}
                  >
                    {PROVEEDORES.map((opcion) => (
                      <button
                        key={opcion}
                        type="button"
                        className={`${estilos.boton} ${estilos.proveedor}`}
                        aria-pressed={proveedor === opcion}
                        onClick={() => setAdjudicados((actuales) => adjudicar(actuales, i, opcion))}
                      >
                        {opcion}
                      </button>
                    ))}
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
