import { describe, expect, it } from 'vitest'
import {
  adjudicar,
  alternarAlta,
  deposito,
  detalleMbta,
  estadoDeArea,
  MBTA_INICIAL,
  puedeAlternar,
  puedeVincular,
  registroDeDocumentos,
  registroDelExpediente,
  registroDeSubasta,
  registroMbta,
  siguienteArea,
  vincular,
  vinculoActivo,
  vinculoDe,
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
    expect(vinculado.registro).toMatch(/TA-0031 vinculada con Carla Fernández/)
    expect(puedeVincular(vinculado, 'B2')).toBe(false)
    expect(vincular(vinculado, 'B2')).toBe(vinculado)
    expect(deposito(vinculado)).toBe(
      'Depósito mensual en TA-0031: $ 50.000 (10% del sueldo de Carla Fernández)',
    )
    expect(alternarAlta(vinculado, 'B1').registro).toMatch(/^Carla Fernández dada de baja\./)
  })

  it('la baja del beneficiario da de baja la cuenta, que no vuelve hasta su alta', () => {
    const baja = alternarAlta(vincular(MBTA_INICIAL, 'B2'), 'B2')
    expect(baja.activos.TA).toBe(false)
    expect(baja.registro).toBe(
      'Martín Gómez dado de baja. TA-0031 también pasa a baja y no se puede dar de alta hasta que Martín Gómez vuelva a estar de alta.',
    )
    expect(vinculoActivo(baja)).toBe(false)
    expect(deposito(baja)).toBe('Sin depósito: la cuenta no tiene un vínculo activo.')

    // The account is locked while its beneficiary is in baja.
    expect(puedeAlternar(baja, 'TA')).toBe(false)
    expect(alternarAlta(baja, 'TA')).toBe(baja)
    expect(detalleMbta(baja, 'TA')).toBe(
      'Cuenta de Tarjeta Activa · bloqueada hasta el alta de Martín Gómez',
    )

    // The beneficiary's alta leaves the account in baja: it comes back by hand.
    const alta = alternarAlta(baja, 'B2')
    expect(alta.registro).toBe(
      'Martín Gómez dado de alta. TA-0031 sigue de baja: hay que darla de alta a mano.',
    )
    expect(alta.activos.TA).toBe(false)
    expect(vinculoActivo(alta)).toBe(false)
    expect(puedeAlternar(alta, 'TA')).toBe(true)

    const cuenta = alternarAlta(alta, 'TA')
    expect(cuenta.registro).toBe('TA-0031 dada de alta. El vínculo con Martín Gómez se reactivó.')
    expect(vinculoActivo(cuenta)).toBe(true)
  })

  it('la baja de la cuenta sola deja el vínculo inactivo y la cuenta reservada', () => {
    const baja = alternarAlta(vincular(MBTA_INICIAL, 'B1'), 'TA')
    expect(baja.registro).toBe(
      'TA-0031 dada de baja. El vínculo con Carla Fernández queda inactivo, pero la cuenta sigue reservada.',
    )
    expect(baja.activos.B1).toBe(true)
    expect(detalleMbta(baja, 'TA')).toBe('Cuenta de Tarjeta Activa · vínculo inactivo')
  })

  it('no se vincula con alguien dado de baja ni con la cuenta dada de baja', () => {
    expect(puedeVincular(alternarAlta(MBTA_INICIAL, 'B1'), 'B1')).toBe(false)
    expect(puedeVincular(alternarAlta(MBTA_INICIAL, 'TA'), 'B2')).toBe(false)
    expect(registroMbta(MBTA_INICIAL)).toMatch(/Ojo: el vínculo es para siempre/)
  })

  it('solo la cuenta y su beneficiario forman parte del vínculo', () => {
    const vinculado = vincular(MBTA_INICIAL, 'B1')
    expect(vinculoDe(MBTA_INICIAL, 'TA')).toBeNull()
    expect(vinculoDe(vinculado, 'B2')).toBeNull()
    expect(vinculoDe(vinculado, 'B1')).toBe('activo')
    expect(vinculoDe(vinculado, 'TA')).toBe('activo')
    expect(vinculoDe(alternarAlta(vinculado, 'TA'), 'B1')).toBe('inactivo')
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
