import { describe, expect, it } from 'vitest'
import {
  adjudicar,
  alternarAlta,
  deposito,
  detalleMbta,
  estadoDeArea,
  MBTA_INICIAL,
  puedeVincular,
  registroDeDocumentos,
  registroDelExpediente,
  registroDeSubasta,
  registroMbta,
  siguienteArea,
  vincular,
  vinculoActivo,
} from './logica'

describe('Expediente digital', () => {
  it('registra cada pase y vuelve a empezar después de la resolución', () => {
    expect(registroDelExpediente(0)).toBe('Expediente iniciado en Mesa de entradas.')
    expect(registroDelExpediente(1)).toBe('Movimiento registrado: Mesa de entradas → Área Legales.')
    expect([0, 1, 2, 3].map((i) => estadoDeArea(i, 2))).toEqual([
      'listo',
      'listo',
      'en curso',
      'pendiente',
    ])
    expect(siguienteArea(3)).toBe(0)
  })
})

describe('MBTA', () => {
  it('el vínculo es único y para siempre', () => {
    const vinculado = vincular(MBTA_INICIAL, 'B1')
    expect(vinculado.registro).toMatch(/TA-0031 vinculada con BEN-0142/)
    expect(puedeVincular(vinculado, 'B2')).toBe(false)
    expect(vincular(vinculado, 'B2')).toBe(vinculado)
    expect(deposito(vinculado)).toBe(
      'Depósito mensual en TA-0031: $ 50.000 (10% del sueldo de BEN-0142)',
    )
  })

  it('la baja deja el vínculo inactivo y la cuenta reservada; el alta lo reactiva solo', () => {
    const baja = alternarAlta(vincular(MBTA_INICIAL, 'B2'), 'B2')
    expect(baja.registro).toBe(
      'BEN-0087 dado de baja. El vínculo con TA-0031 queda inactivo, pero la cuenta sigue reservada.',
    )
    expect(vinculoActivo(baja)).toBe(false)
    expect(detalleMbta(baja, 'TA')).toBe('Cuenta de Tarjeta Activa · vínculo inactivo')
    expect(deposito(baja)).toBe('Sin depósito: la cuenta no tiene un vínculo activo.')

    const alta = alternarAlta(baja, 'B2')
    expect(alta.registro).toBe('BEN-0087 dado de alta. El vínculo con TA-0031 se reactivó solo.')
    expect(vinculoActivo(alta)).toBe(true)
  })

  it('no se vincula con alguien dado de baja ni con la cuenta dada de baja', () => {
    expect(puedeVincular(alternarAlta(MBTA_INICIAL, 'B1'), 'B1')).toBe(false)
    expect(puedeVincular(alternarAlta(MBTA_INICIAL, 'TA'), 'B2')).toBe(false)
    expect(registroMbta(MBTA_INICIAL)).toMatch(/Ojo: el vínculo es para siempre/)
  })
})

describe('Compras', () => {
  it('la postulación está completa solo con todos los documentos', () => {
    expect(registroDeDocumentos([true, false, false, false])).toBe(
      'Documentación: 1 de 4 archivos subidos.',
    )
    expect(registroDeDocumentos([true, true, true, true])).toBe(
      'Postulación completa: lista para evaluar.',
    )
  })

  it('cada renglón tiene un solo proveedor', () => {
    const uno = adjudicar([null, null, null], 0, 'Proveedor A')
    const cambio = adjudicar(uno, 0, 'Proveedor B')
    expect(cambio).toEqual(['Proveedor B', null, null])
    expect(registroDeSubasta(cambio)).toBe('Renglones adjudicados: 1 de 3.')
    expect(registroDeSubasta(['Proveedor A', 'Proveedor B', 'Proveedor A'])).toBe(
      'Todos los renglones adjudicados.',
    )
  })
})
