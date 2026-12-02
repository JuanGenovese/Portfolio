/**
 * The rules each demo shows, as pure functions (no React), word for word with the canvas.
 * The components only render this state and call these functions.
 */

// ---- Expediente digital ------------------------------------------------------------------

export const AREAS = ['Mesa de entradas', 'Área Legales', 'Área Técnica', 'Resolución'] as const

export type EstadoDeArea = 'listo' | 'en curso' | 'pendiente'

export const estadoDeArea = (indice: number, actual: number): EstadoDeArea =>
  indice < actual ? 'listo' : indice === actual ? 'en curso' : 'pendiente'

export const registroDelExpediente = (actual: number) =>
  actual === 0
    ? 'Expediente iniciado en Mesa de entradas.'
    : `Movimiento registrado: ${AREAS[actual - 1]} → ${AREAS[actual]}.`

export const siguienteArea = (actual: number) => (actual + 1) % AREAS.length

// ---- MBTA ---------------------------------------------------------------------------------

export type ClaveMbta = 'B1' | 'B2' | 'TA'
export type Beneficiario = Exclude<ClaveMbta, 'TA'>

export const ENTIDADES_MBTA: Record<ClaveMbta, { id: string; tipo: string; sueldo: number }> = {
  B1: { id: 'BEN-0142', tipo: 'Monotributista · Escala B', sueldo: 500_000 },
  B2: { id: 'BEN-0087', tipo: 'Becario · Escala A', sueldo: 320_000 },
  TA: { id: 'TA-0031', tipo: 'Cuenta de Tarjeta Activa', sueldo: 0 },
}

export interface EstadoMbta {
  activos: Record<ClaveMbta, boolean>
  vinculo: Beneficiario | null
  registro: string | null
}

export const MBTA_INICIAL: EstadoMbta = {
  activos: { B1: true, B2: true, TA: true },
  vinculo: null,
  registro: null,
}

/** The link only counts while both the beneficiary and the account are active. */
export const vinculoActivo = ({ activos, vinculo }: EstadoMbta) =>
  vinculo !== null && activos[vinculo] && activos.TA

const estaVinculado = (clave: ClaveMbta, vinculo: Beneficiario | null) =>
  clave === 'TA' ? vinculo !== null : vinculo === clave

export function alternarAlta(estado: EstadoMbta, clave: ClaveMbta): EstadoMbta {
  const activos = { ...estado.activos, [clave]: !estado.activos[clave] }
  const { id } = ENTIDADES_MBTA[clave]
  let registro = `${id}${activos[clave] ? ' dado de alta.' : ' dado de baja.'}`
  const { vinculo } = estado
  if (vinculo && estaVinculado(clave, vinculo)) {
    const otro = clave === 'TA' ? ENTIDADES_MBTA[vinculo].id : 'TA-0031'
    if (!activos[clave]) {
      registro += ` El vínculo con ${otro} queda inactivo, pero la cuenta sigue reservada.`
    } else if (activos[vinculo] && activos.TA) {
      registro += ` El vínculo con ${otro} se reactivó solo.`
    }
  }
  return { ...estado, activos, registro }
}

/** A link is possible only once, and only between active entities. */
export const puedeVincular = (estado: EstadoMbta, beneficiario: Beneficiario) =>
  estado.vinculo === null && estado.activos[beneficiario] && estado.activos.TA

export function vincular(estado: EstadoMbta, beneficiario: Beneficiario): EstadoMbta {
  if (!puedeVincular(estado, beneficiario)) return estado
  return {
    ...estado,
    vinculo: beneficiario,
    registro: `TA-0031 vinculada con ${ENTIDADES_MBTA[beneficiario].id}. El vínculo es único: ya no se puede vincular con otro beneficiario.`,
  }
}

export const registroMbta = (estado: EstadoMbta) =>
  estado.registro ??
  (estado.vinculo
    ? 'El vínculo es único: TA-0031 ya no se puede vincular con otro beneficiario.'
    : 'Vinculá la cuenta con un beneficiario activo. Ojo: el vínculo es para siempre.')

const pesos = (monto: number) => `$ ${Math.round(monto).toLocaleString('es-AR')}`

export function deposito(estado: EstadoMbta) {
  if (!vinculoActivo(estado)) return 'Sin depósito: la cuenta no tiene un vínculo activo.'
  const { id, sueldo } = ENTIDADES_MBTA[estado.vinculo!]
  return `Depósito mensual en TA-0031: ${pesos(sueldo * 0.1)} (10% del sueldo de ${id})`
}

/** The line under each entity: its type, plus the link state when it has one. */
export function detalleMbta(estado: EstadoMbta, clave: ClaveMbta) {
  const { tipo } = ENTIDADES_MBTA[clave]
  if (!estaVinculado(clave, estado.vinculo)) return tipo
  return `${tipo}${vinculoActivo(estado) ? ' · vínculo activo' : ' · vínculo inactivo'}`
}

// ---- Gestión de proyectos ------------------------------------------------------------------

export type EstadoDeProyecto = 'Aprobado' | 'En revisión' | 'Stand by' | 'Desaprobado'

export const PROYECTOS_DE_LA_DEMO = [
  {
    nombre: 'Centro de salud barrial',
    avance: 62,
    presupuesto: 55,
    novedad: 'Se terminó la estructura del primer piso.',
  },
  {
    nombre: 'Ciclovía en avenida principal',
    avance: 30,
    presupuesto: 41,
    novedad: 'Se adjudicó el segundo tramo.',
  },
  {
    nombre: 'Renovación de plaza',
    avance: 85,
    presupuesto: 78,
    novedad: 'Falta instalar la iluminación.',
  },
] as const

export const ESTADOS_INICIALES: readonly EstadoDeProyecto[] = [
  'Aprobado',
  'En revisión',
  'Stand by',
]

export const DECISIONES: readonly { estado: EstadoDeProyecto; boton: string }[] = [
  { estado: 'Aprobado', boton: 'Aprobar' },
  { estado: 'Desaprobado', boton: 'Desaprobar' },
  { estado: 'Stand by', boton: 'Stand by' },
]

export const registroDeDecision = (proyecto: number, estado: EstadoDeProyecto) =>
  `${PROYECTOS_DE_LA_DEMO[proyecto]!.nombre}: ${estado.toLowerCase()}.`

// ---- Compras ------------------------------------------------------------------------------

export const DOCUMENTOS = [
  'Constancia de inscripción',
  'Propuesta técnica',
  'Propuesta económica',
  'Certificado fiscal',
] as const

export const DOCUMENTOS_INICIALES: readonly boolean[] = [true, false, false, false]

export const porcentajeDeDocumentos = (subidos: readonly boolean[]) =>
  Math.round((subidos.filter(Boolean).length / DOCUMENTOS.length) * 100)

export function registroDeDocumentos(subidos: readonly boolean[]) {
  const cantidad = subidos.filter(Boolean).length
  return cantidad === DOCUMENTOS.length
    ? 'Postulación completa: lista para evaluar.'
    : `Documentación: ${cantidad} de ${DOCUMENTOS.length} archivos subidos.`
}

export const RENGLONES = [
  'Pavimentación de la autopista',
  'Construcción del peaje',
  'Administración del peaje',
] as const

export const PROVEEDORES = ['Proveedor A', 'Proveedor B'] as const
export type Proveedor = (typeof PROVEEDORES)[number]

/** Each line item has a single supplier: picking another replaces it. */
export const adjudicar = (actuales: readonly (Proveedor | null)[], renglon: number, a: Proveedor) =>
  actuales.map((proveedor, i) => (i === renglon ? a : proveedor))

export function registroDeSubasta(adjudicados: readonly (Proveedor | null)[]) {
  const cantidad = adjudicados.filter(Boolean).length
  return cantidad === RENGLONES.length
    ? 'Todos los renglones adjudicados.'
    : `Renglones adjudicados: ${cantidad} de ${RENGLONES.length}.`
}
