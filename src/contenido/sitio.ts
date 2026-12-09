/** Content shared by several sections. Anything not confirmed yet goes [between brackets]. */

/** The domain in production (Vercel redirects juancruzgenovese.com to www). */
export const SITIO = 'https://www.juancruzgenovese.com'

/** The CV, served from `public/` under this name. */
export const URL_DEL_CV = '/JuanCruzGenovese-FullStack.pdf'
/** Name the browser gives the CV when it is downloaded (the `download` attribute). */
export const NOMBRE_DEL_CV = 'JuanCruzGenovese - FullStack.pdf'

/** Each href is one of the page's ids (ID in movimiento/marcas.ts): sitio.test.ts checks it. */
export const NAVEGACION = [
  { href: '#proyectos', texto: 'Proyectos' },
  { href: '#experiencia', texto: 'Experiencia' },
  { href: '#como-trabajo', texto: 'Cómo trabajo' },
  { href: '#contacto', texto: 'Contacto' },
] as const

/** Phone menu: the sections in the order the phone shows them. */
export const NAVEGACION_MOVIL = [
  { href: '#proyecto-destacado', texto: 'Proyecto destacado' },
  { href: '#como-trabajo-movil', texto: 'Cómo trabajo' },
  { href: '#proyectos', texto: 'Proyectos y experiencia' },
  { href: '#contacto', texto: 'Contacto' },
] as const

export interface Etapa {
  numero: string
  nombre: string
  descripcion: string
}

/** The "Cómo trabajo" card: the only method section of the site. */
export const ETAPAS: readonly Etapa[] = [
  {
    numero: '1',
    nombre: 'Entender',
    descripcion:
      'Relevo con el cliente y los usuarios cómo trabajan hoy, qué los frena y qué necesitan de verdad.',
  },
  {
    numero: '2',
    nombre: 'Definir',
    descripcion: 'Paso las necesidades del cliente y del negocio a un plan técnico claro.',
  },
  {
    numero: '3',
    nombre: 'Construir',
    descripcion:
      'Desarrollo la base de datos, el backend y la interfaz con agentes de IA, y reviso lo que generan.',
  },
  {
    numero: '4',
    nombre: 'Entregar',
    descripcion: 'Lo pruebo, lo despliego en producción y lo ajusto según el uso real.',
  },
]

/** Under the "Cómo trabajo" title, on desktop and on the phone. */
export const SUBTITULO_PROCESO =
  'Spec-Driven Development: primero defino qué hay que construir y después lo construyo con agentes de IA.'

export const STACK_ACTUAL = ['FastAPI', 'Vue + TypeScript', 'PostgreSQL'] as const

/** Seconds each stage stays before the card moves on. */
export const SEGUNDOS_POR_ETAPA = 3.8
