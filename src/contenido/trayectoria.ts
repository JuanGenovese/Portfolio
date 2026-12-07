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
  /** Phone: what it is and with what, in one line (DESIGN.md §9). */
  resumenCorto: string
  repositorio: string
  /** What the technology filter matches. */
  etiquetas: readonly Tecnologia[]
}

/** Projects without their own public repository link to the GitHub profile. */
const PERFIL_DE_GITHUB = 'https://github.com/JuanGenovese'

export const PROYECTOS_PERSONALES: readonly ProyectoPersonal[] = [
  {
    nombre: 'IMAYKANA',
    descripcion:
      'E-commerce de moda circular de punta a punta: catálogo con filtros y búsqueda en tiempo real, carrito persistente, cierre del pedido por WhatsApp y panel para administrar productos, categorías y usuarios.',
    stack: 'Next.js, TypeScript, PostgreSQL, Drizzle, Supabase, Docker',
    resumenCorto: 'E-commerce de moda circular · Next.js y PostgreSQL',
    repositorio: PERFIL_DE_GITHUB,
    etiquetas: ['TypeScript', 'React', 'PostgreSQL', 'Docker'],
  },
  {
    nombre: 'Chusetts',
    descripcion:
      'Sistema de gestión simple para una cervecería: stock, ventas, caja, movimientos y gastos.',
    stack: 'Python, Streamlit, SQLite',
    resumenCorto: 'Stock, ventas y caja de una cervecería · Python y Streamlit',
    repositorio: 'https://github.com/santiagorivasjordan/chusetts',
    etiquetas: ['Python'],
  },
]

export interface Puesto {
  clave: string
  periodo: string
  lugar: string
  actual?: true
  rol: string
  /** What the role is about, before the list (the CV has one for some roles). */
  descripcion?: string
  logros: readonly string[]
  stack: string
  etiquetas: readonly Tecnologia[]
}

/** Same roles, order and achievements as the CV. */
export const EXPERIENCIA: readonly Puesto[] = [
  {
    clave: 'muni',
    periodo: 'Julio 2025 a hoy',
    lugar: 'Córdoba Ciudad Inteligente',
    actual: true,
    rol: 'Desarrollador Full Stack',
    logros: [
      'MBTA (altas y bajas de monotributistas y becarios, y cuentas de Tarjeta Activa): desarrollé funcionalidades en PHP (backend) y TypeScript/Vue (frontend). Después migré el backend a FastAPI y rediseñé la base de datos: de un esquema sin relaciones a un modelo normalizado con claves foráneas y lógica de negocio.',
      'Gestión de proyectos: construí desde cero una plataforma full stack que integra las secretarías municipales con la intendencia y mejora la trazabilidad administrativa.',
      'Compras: mantenimiento y soporte en producción, en contacto constante con los implementadores.',
      'También: procedimientos y funciones almacenadas en PostgreSQL, arquitecturas monolíticas y de microservicios, y frontend con Vue, Quasar y Tailwind.',
    ],
    stack: 'Python, FastAPI, PHP, Vue, PostgreSQL',
    etiquetas: ['Python', 'PHP', 'Vue', 'TypeScript', 'PostgreSQL'],
  },
  {
    clave: 'aha',
    periodo: 'Octubre 2026 a hoy · antes, de marzo a septiembre 2024',
    lugar: 'Asociación Herpetológica Argentina',
    actual: true,
    rol: 'Infraestructura y backend (freelance)',
    descripcion:
      'Único responsable de Cuadernos de Herpetología, la plataforma de la revista científica (OJS): infraestructura, aplicación y base de datos. Trabajo directamente con el equipo directivo de la revista para evolucionar, actualizar y mantener el sistema.',
    logros: [
      'Actual: configuro la infraestructura de los servidores, corrijo vulnerabilidades e implemento un flujo de trabajo separado por ambientes (producción, staging y local).',
      '2024: recuperé la plataforma, caída en producción y con problemas críticos de rendimiento: reactivé servicios, corregí errores críticos y sumé funcionalidades nuevas. Sin documentación previa, migré entre servidores Apache, configuré SMTP, eliminé código malicioso y mejoré el código heredado.',
    ],
    stack: 'PHP, Linux, MariaDB',
    etiquetas: ['PHP'],
  },
  {
    clave: 'conicet',
    periodo: 'Abril 2024 a julio 2025',
    lugar: 'CONICET',
    rol: 'Desarrollador Full Stack (freelance)',
    logros: [
      'VisorAmbiental: heredé un código fuente abandonado y lo volví a levantar: configuré la infraestructura y sumé funcionalidades nuevas hasta ponerlo en producción.',
      'Desarrollé y mantuve aplicaciones web con React, Laravel y Vue.',
      'Administré entornos Linux con Docker y despliegues en Ubuntu.',
    ],
    stack: 'React, Laravel, Vue, Docker',
    etiquetas: ['React', 'Vue', 'PHP', 'Docker'],
  },
]

export const FORMACION = [
  { titulo: 'Diplomatura en Ciencias de Datos', lugar: 'FaMAF, UNC' },
  { titulo: 'Bootcamp Full Stack', lugar: 'Henry' },
  { titulo: 'Ingeniería en Sistemas', lugar: 'UTN FRC' },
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
