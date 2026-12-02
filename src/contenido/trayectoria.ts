/** Personal projects, experience, education and contact. Experience follows the CV. */

export const TECNOLOGIAS = [
  'Todas',
  'TypeScript',
  'React',
  'Vue',
  'Node.js',
  'Python',
  'PostgreSQL',
  'Docker',
  'PHP',
] as const

export type Tecnologia = (typeof TECNOLOGIAS)[number]

export interface ProyectoPersonal {
  nombre: string
  descripcion: string
  stack: string
  repositorio: string
  /** What the technology filter matches. */
  etiquetas: readonly Tecnologia[]
}

export const PROYECTOS_PERSONALES: readonly ProyectoPersonal[] = [
  {
    nombre: 'IMAYKANA',
    descripcion:
      'E-commerce de moda circular de punta a punta: catálogo con filtros y búsqueda en tiempo real, carrito persistente, cierre del pedido por WhatsApp y panel para administrar productos, categorías y usuarios.',
    stack: 'Next.js, TypeScript, PostgreSQL, Drizzle, Supabase, Docker',
    repositorio: 'https://github.com/JuanGenovese/IMAYKANA',
    etiquetas: ['TypeScript', 'React', 'PostgreSQL', 'Docker'],
  },
  {
    nombre: 'Chusetts',
    descripcion:
      'Sistema de gestión para una cervecería, más una app de puntos para clientes que usa el mismo backend.',
    stack: '[Stack a confirmar]',
    repositorio: 'https://github.com/santiagorivasjordan/chusetts',
    etiquetas: [],
  },
]

export interface Puesto {
  clave: string
  periodo: string
  lugar: string
  actual?: true
  rol: string
  logros: readonly string[]
  stack: string
  etiquetas: readonly Tecnologia[]
}

/** Same roles and achievements as the CV. */
export const EXPERIENCIA: readonly Puesto[] = [
  {
    clave: 'muni',
    periodo: 'Julio 2025 a hoy',
    lugar: 'Ciudad Inteligente, Municipalidad de Córdoba',
    actual: true,
    rol: 'Full Stack Developer',
    logros: [
      'Digitalizo trámites y procesos administrativos públicos, con impacto directo en el ciudadano.',
      'Creé una plataforma de gestión de proyectos que conecta las secretarías municipales con la intendencia y mejora la trazabilidad administrativa.',
      'Desarrollo APIs REST con validación, autenticación y lógica de negocio compleja, sobre arquitecturas monolíticas y de microservicios.',
      'Modelo la base en PostgreSQL con procedimientos, triggers y funciones, y optimizo los datos transaccionales.',
      'Trabajo con agentes de IA para generar código testeado, con control total de la arquitectura.',
    ],
    stack: 'FastAPI, Vue + TypeScript, Quasar, Tailwind, PostgreSQL',
    etiquetas: ['TypeScript', 'Vue', 'Python', 'PostgreSQL'],
  },
  {
    clave: 'conicet',
    periodo: 'Abril 2024 a julio 2025',
    lugar: 'CONICET',
    rol: 'Full Stack Developer',
    logros: [
      'Desarrollé y evolucioné aplicaciones web en producción: la landing de AnurApp y VisorAmbiental.',
      'Empaqueté las aplicaciones con Docker, administré entornos Linux y desplegué en servidores Ubuntu.',
      'Recuperé una aplicación productiva caída y sin documentación: corregí errores de infraestructura y de código, y sumé funcionalidades nuevas.',
    ],
    stack: 'React, Vue, Laravel (PHP), Docker, Linux',
    etiquetas: ['React', 'Vue', 'PHP', 'Docker'],
  },
  {
    clave: 'aha',
    periodo: 'Marzo a septiembre 2024',
    lugar: 'Asociación Herpetológica Argentina',
    rol: 'Infraestructura y Backend (PHP)',
    logros: [
      'Mejoré el rendimiento y la seguridad de una aplicación PHP en producción: optimicé consultas, refactoricé código heredado y eliminé código malicioso.',
      'Migré servidores Apache y configuré servicios SMTP en Linux.',
    ],
    stack: 'PHP, Apache, Linux',
    etiquetas: ['PHP'],
  },
]

export const FORMACION = [
  { titulo: 'Diplomatura en Ciencias de Datos', lugar: 'FaMAF, UNC' },
  { titulo: 'Bootcamp Full Stack', lugar: 'Henry' },
  { titulo: 'Ingeniería en Sistemas', lugar: 'UTN FRC (1.er año)' },
  { titulo: 'Inglés', lugar: 'B2' },
] as const

export const CONTACTO = {
  email: { texto: 'juancruzgenovese22@gmail.com', href: 'mailto:juancruzgenovese22@gmail.com' },
  linkedin: 'https://www.linkedin.com/in/juancruzgenovese/',
  github: 'https://github.com/JuanGenovese',
} as const

/** Fully visible when the filter is off or the item uses the chosen technology. */
export const coincide = (etiquetas: readonly Tecnologia[], elegida: Tecnologia) =>
  elegida === 'Todas' || etiquetas.includes(elegida)
