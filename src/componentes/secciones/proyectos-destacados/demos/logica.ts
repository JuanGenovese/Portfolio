/**
 * The rules each demo shows, as pure functions (no React).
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

/** `femenino` only sets the agreement of the log ("dada de baja", "vinculada"). */
export const ENTIDADES_MBTA: Record<
  ClaveMbta,
  { id: string; tipo: string; sueldo: number; femenino: boolean }
> = {
  B1: {
    id: 'Carla Fernández',
    tipo: 'Monotributista · Escala B',
    sueldo: 500_000,
    femenino: true,
  },
  B2: { id: 'Martín Gómez', tipo: 'Becario · Escala A', sueldo: 320_000, femenino: false },
  TA: { id: 'TA-0031', tipo: 'Cuenta de Tarjeta Activa', sueldo: 0, femenino: true },
}

const CUENTA = ENTIDADES_MBTA.TA.id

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

/** Whether the entity takes part in the link and, if it does, whether the link is active. */
export const vinculoDe = (estado: EstadoMbta, clave: ClaveMbta) =>
  !estaVinculado(clave, estado.vinculo) ? null : vinculoActivo(estado) ? 'activo' : 'inactivo'

const dadoDe = (clave: ClaveMbta, alta: boolean) => {
  const { id, femenino } = ENTIDADES_MBTA[clave]
  return `${id} ${femenino ? 'dada' : 'dado'} de ${alta ? 'alta' : 'baja'}.`
}

/**
 * The account depends on the beneficiary it is linked to: it cannot be given an alta while
 * that beneficiary is in baja. Every other change is allowed.
 */
export const puedeAlternar = ({ activos, vinculo }: EstadoMbta, clave: ClaveMbta) =>
  !(clave === 'TA' && !activos.TA && vinculo !== null && !activos[vinculo])

/**
 * Rules of the link:
 * - The beneficiary's baja takes the linked account down with it.
 * - The beneficiary's alta does not bring the account back: it is given an alta by hand.
 * - The account's alta, with its beneficiary active, reactivates the link.
 * - The account's baja leaves the link inactive and the account reserved.
 */
export function alternarAlta(estado: EstadoMbta, clave: ClaveMbta): EstadoMbta {
  if (!puedeAlternar(estado, clave)) return estado
  const alta = !estado.activos[clave]
  const activos = { ...estado.activos, [clave]: alta }
  let registro = dadoDe(clave, alta)
  const { vinculo } = estado
  if (vinculo && estaVinculado(clave, vinculo)) {
    const beneficiario = ENTIDADES_MBTA[vinculo].id
    if (clave === 'TA') {
      registro += alta
        ? ` El vínculo con ${beneficiario} se reactivó.`
        : ` El vínculo con ${beneficiario} queda inactivo, pero la cuenta sigue reservada.`
    } else if (!alta) {
      const cuentaActiva = activos.TA
      activos.TA = false
      registro += cuentaActiva
        ? ` ${CUENTA} también pasa a baja y no se puede dar de alta hasta que ${beneficiario} vuelva a estar de alta.`
        : ` ${CUENTA} sigue de baja y no se puede dar de alta hasta que ${beneficiario} vuelva a estar de alta.`
    } else {
      registro += ` ${CUENTA} sigue de baja: hay que darla de alta a mano.`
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
    registro: `${CUENTA} vinculada con ${ENTIDADES_MBTA[beneficiario].id}. El vínculo es único: ya no se puede vincular con otro beneficiario.`,
  }
}

export const registroMbta = (estado: EstadoMbta) =>
  estado.registro ??
  (estado.vinculo
    ? `El vínculo es único: ${CUENTA} ya no se puede vincular con otro beneficiario.`
    : 'Vinculá la cuenta con un beneficiario activo. Ojo: el vínculo es para siempre.')

const pesos = (monto: number) => `$ ${Math.round(monto).toLocaleString('es-AR')}`

export function deposito(estado: EstadoMbta) {
  if (!vinculoActivo(estado)) return 'Sin depósito: la cuenta no tiene un vínculo activo.'
  const { id, sueldo } = ENTIDADES_MBTA[estado.vinculo!]
  return `Depósito mensual en ${CUENTA}: ${pesos(sueldo * 0.1)} (10% del sueldo de ${id})`
}

/** The line under each entity: its type, plus the link state when it has one. */
export function detalleMbta(estado: EstadoMbta, clave: ClaveMbta) {
  const { tipo } = ENTIDADES_MBTA[clave]
  const vinculo = vinculoDe(estado, clave)
  if (!vinculo) return tipo
  if (!puedeAlternar(estado, clave)) {
    return `${tipo} · bloqueada hasta el alta de ${ENTIDADES_MBTA[estado.vinculo!].id}`
  }
  return `${tipo} · vínculo ${vinculo}`
}

// ---- Gestión de proyectos ------------------------------------------------------------------

export type EstadoDeProyecto = 'Aprobado' | 'En revisión' | 'Stand by' | 'Desaprobado'

export const PROYECTOS_DE_LA_DEMO = [
  {
    nombre: 'Centro de salud barrial',
    avance: 62,
    presupuesto: 55,
    novedad: 'Se terminó la estructura del primer piso.',
    estadoInicial: 'Aprobado',
  },
  {
    nombre: 'Ciclovía en avenida principal',
    avance: 30,
    presupuesto: 41,
    novedad: 'Se adjudicó el segundo tramo.',
    estadoInicial: 'En revisión',
  },
  {
    nombre: 'Renovación de plaza',
    avance: 85,
    presupuesto: 78,
    novedad: 'Falta instalar la iluminación.',
    estadoInicial: 'Stand by',
  },
] as const

export const ESTADOS_INICIALES: readonly EstadoDeProyecto[] = PROYECTOS_DE_LA_DEMO.map(
  (proyecto) => proyecto.estadoInicial,
)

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

/** The first document starts uploaded, so the demo opens halfway through. */
export const DOCUMENTOS_INICIALES: readonly boolean[] = DOCUMENTOS.map((_, i) => i === 0)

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

export const ADJUDICACION_INICIAL: readonly (Proveedor | null)[] = RENGLONES.map(() => null)

/** Each line item has a single supplier: picking another replaces it. */
export const adjudicar = (actuales: readonly (Proveedor | null)[], renglon: number, a: Proveedor) =>
  actuales.map((proveedor, i) => (i === renglon ? a : proveedor))

export function registroDeSubasta(adjudicados: readonly (Proveedor | null)[]) {
  const cantidad = adjudicados.filter(Boolean).length
  return cantidad === RENGLONES.length
    ? 'Todos los renglones adjudicados.'
    : `Renglones adjudicados: ${cantidad} de ${RENGLONES.length}.`
}
