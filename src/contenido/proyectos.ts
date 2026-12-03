/**
 * The featured project: Mini muni, a small municipality that shows what Juan builds at the
 * Municipalidad de Córdoba. One project, four parts, each with its own tab and demo.
 */
export const PROYECTO_DESTACADO = {
  nombre: 'Prototipo Municipal',
  descripcion:
    'Prototipo de plataforma de gobierno digital que reproduce, a escala reducida, el tipo de sistemas en los que trabaje para la Municipalidad de Córdoba. La aplicación está organizada en cuatro módulos funcionales e intercomunicados, cada uno accesible desde su propia pestaña y con una demo operativa.',
  aviso:
    'Proyecto en etapas finales de desarrollo. Mientras tanto, podés probar la demo interactiva de cada parte.',
  /** Phone: the description and the notice, each in one line (DESIGN.md §9). */
  bajadaCorta: 'Cuatro módulos conectados, cada uno con su demo.',
  avisoCorto: 'En etapas finales de desarrollo.',
}

export type ClaveDeProyecto = 'expediente' | 'mbta' | 'proyectos' | 'compras'

export interface ProyectoDestacado {
  clave: ClaveDeProyecto
  pestana: string
  etiqueta: string
  titulo: string
  descripcion: string
  /** Shown as chips (Expediente) or as a line under the description (the summaries). */
  stack: readonly string[]
  /** Mini projects: the stack in one line. */
  resumen?: string
  /** Phone: what it is in one line, under the name in the closed row. */
  resumenCorto: string
}

export const PROYECTOS_DESTACADOS: readonly ProyectoDestacado[] = [
  {
    clave: 'expediente',
    resumenCorto: 'Trámites que pasan entre áreas, con su historial',
    pestana: 'Expediente digital',
    etiqueta: 'En desarrollo',
    titulo: 'Expediente digital',
    descripcion:
      'Sistema de trámites de punta a punta: se inicia un expediente, se adjuntan documentos y el expediente pasa entre áreas con su historial completo.',
    stack: ['React + TypeScript', 'Node + Express', 'REST', 'PostgreSQL', 'Redis', 'Docker'],
  },
  {
    clave: 'mbta',
    resumenCorto: 'Altas, bajas y cuentas de Tarjeta Activa',
    pestana: 'MBTA',
    etiqueta: 'En desarrollo',
    titulo: 'MBTA',
    descripcion:
      'Gestion de altas y bajas de proveedores internos de servicios (Monotributistas y Becarios) y sus cuentas de Tarjeta Activa.',
    stack: ['React + TypeScript', 'Node + Express', 'REST', 'PostgreSQL', 'Docker'],
    resumen: 'React + TypeScript, Node + Express, REST, PostgreSQL y Docker.',
  },
  {
    clave: 'proyectos',
    resumenCorto: 'Avance y presupuesto de los proyectos municipales',
    pestana: 'Gestión de proyectos',
    etiqueta: 'En desarrollo',
    titulo: 'Gestión de proyectos',
    descripcion:
      'App de gestión interna para el equipo de intendencia para dar seguimiento al avance, el presupuesto y las novedades de los proyectos de la Municipalidad. Pueden ser aprobados, desaprobados o dejados en stand by.',
    stack: ['React + TypeScript', 'Node + Express', 'GraphQL', 'PostgreSQL', 'Redis', 'Docker'],
    resumen: 'React + TypeScript, Node + Express, GraphQL, PostgreSQL, Redis y Docker.',
  },
  {
    clave: 'compras',
    resumenCorto: 'Contratación de proveedores: directa o por subasta',
    pestana: 'Compras',
    etiqueta: 'En desarrollo',
    titulo: 'Compras',
    descripcion:
      'Gestion la contratación de proveedores externos de productos y servicios de la Municipalidad, en dos modalidades: contratación directa, donde los interesados se postulan subiendo la documentación requerida, y subasta, del proyecto completo o por renglones.',
    stack: ['React + TypeScript', 'Node + Express', 'REST', 'PostgreSQL', 'Redis', 'Docker'],
    resumen: 'React + TypeScript, Node + Express, REST, PostgreSQL, Redis y Docker.',
  },
]
