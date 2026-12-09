/**
 * The contract between the markup and the motion scripts: every id, class and data attribute
 * a script looks up. The markup spreads these helpers instead of writing the attributes by
 * hand, and the scripts build their selectors from the same names, so a typo or a rename
 * fails the type check instead of silently turning an animation off.
 *
 * The CSS uses some of these names too (globals.css, the modules): rename them there as well.
 */

/**
 * The page's ids: the scripts look them up and the links inside the page point to them (the
 * navigation in contenido/sitio.ts too: its test checks every link against these).
 */
export const ID = {
  /** The fixed header: the scenes measure it. */
  encabezado: 'encabezado',
  /** The main content: the skip link's target, and what the open phone menu makes inert. */
  contenido: 'contenido',
  /** The first-load screen (PantallaDeCarga). */
  carga: 'carga',
  inicio: 'inicio',
  proyectoDestacado: 'proyecto-destacado',
  /** "Proyectos personales y experiencia": where the way out of the featured project lands. */
  proyectos: 'proyectos',
  experiencia: 'experiencia',
  /** "Cómo trabajo": a card in the hero on desktop, a screen of its own on a phone. */
  comoTrabajo: 'como-trabajo',
  comoTrabajoMovil: 'como-trabajo-movil',
  contacto: 'contacto',
} as const

export const ancla = (id: (typeof ID)[keyof typeof ID]) => `#${id}` as const

/** Global classes the scripts look up (globals.css). */
export const CLASE = {
  /** A screen-sized view: the unit the transitions move between. */
  pantalla: 'pantalla',
  /** Fades in the first time it enters the screen (Revelar). */
  revelar: 'revelar',
} as const

/* Transition from the hero to the featured project (transicionAlProyecto.ts). */

/** The pieces of the hero, and the header's CV button, that the transition moves. */
export type PiezaDeTransicion = 'titulo' | 'bajada' | 'cv' | 'ver-proyecto' | 'cv-destino'

export const marcaDeTransicion = (pieza: PiezaDeTransicion) => ({ 'data-transicion': pieza })
export const selectorDeTransicion = (pieza?: PiezaDeTransicion) =>
  pieza ? `[data-transicion="${pieza}"]` : '[data-transicion]'
export const ATRIBUTO_DE_TRANSICION = 'data-transicion'

/* Way out of the featured project to the next view (salidaDeProyectos.ts). */

/** Which side of the screen a piece leaves by. */
export type LadoDeSalida = 'izquierda' | 'derecha'

/** A piece that slides out to `lado`; `orden` is its place in its column, from the top. */
export const marcaDeSalida = (lado: LadoDeSalida, orden: number) => ({
  'data-salida': lado,
  'data-orden': orden,
})
/** The row of tabs: they leave one by one, left to right. */
export const MARCA_DE_PESTANAS = { 'data-salida': 'pestanas' } as const
export const selectorDeSalida = (salida: LadoDeSalida | 'pestanas') => `[data-salida="${salida}"]`
/** The open tab's demo card: the last child of the panel (each demo renders its own card). */
export const DEMO_DEL_PANEL = '[role="tabpanel"] > :last-child'

/* First-load screen (cargaInicial.ts). */

export type ParteDeCarga =
  'icono' | 'cuerpo' | 'canto' | 'cara' | 'cara-barra' | 'barra' | 'porcentaje'

export const marcaDeCarga = (parte: ParteDeCarga) => ({ 'data-carga': parte })
export const selectorDeCarga = (parte: ParteDeCarga) => `[data-carga="${parte}"]`

/* Contact scene (escenaContacto.ts). */

/** The content of the contact card, which the scene lays out again. */
export const MARCA_DE_CONTENIDO = { 'data-contenido': '' } as const
export const SELECTOR_DE_CONTENIDO = '[data-contenido]'
/** A word or button of that content: each one moves on its own. */
export const MARCA_DE_PIEZA = { 'data-pieza': '' } as const
export const SELECTOR_DE_PIEZA = '[data-pieza]'
/** The wrapper of a Tarjeta3D (it always carries data-activa). */
export const SELECTOR_DE_TARJETA_3D = '[data-activa]'
