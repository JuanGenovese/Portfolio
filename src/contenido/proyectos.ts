/** Featured projects, word for word as in the canvas ("E · Elegida v3"). */

export type ClaveDeProyecto = 'expediente' | 'mbta' | 'proyectos' | 'compras'

export interface ProyectoDestacado {
  clave: ClaveDeProyecto
  pestana: string
  etiqueta: string
  titulo: string
  descripcion: string
  /** Shown as chips (Expediente) or as a line under the description (the summaries). */
  stack: readonly string[]
  /** Mini projects: "Versión resumida de un sistema municipal." plus the stack in one line. */
  resumen?: string
  /** Links to fill in once the suite is deployed. */
  links?: { demo: string; repositorio: string }
}

export const PROYECTOS_DESTACADOS: readonly ProyectoDestacado[] = [
  {
    clave: 'expediente',
    pestana: 'Expediente digital',
    etiqueta: 'En desarrollo',
    titulo: 'Expediente digital',
    descripcion:
      'Un sistema de trámites de punta a punta: el ciudadano inicia un expediente, adjunta documentos y el expediente pasa entre áreas con su historial completo.',
    stack: ['React + TypeScript', 'Node + Express', 'REST', 'PostgreSQL', 'Redis', 'Docker'],
    links: { demo: '#', repositorio: '#' },
  },
  {
    clave: 'mbta',
    pestana: 'MBTA',
    etiqueta: 'Mini proyecto, en preparación',
    titulo: 'MBTA',
    descripcion:
      'Monotributistas, Becarios y Tarjeta Activa. Gestiona las altas y bajas de los beneficiarios (monotributistas y becarios) y de sus cuentas de Tarjeta Activa, donde la Municipalidad deposita el 10% de su sueldo para usar en comercios adheridos. Cada cuenta se vincula con un solo beneficiario, para siempre.',
    stack: ['React + TypeScript', 'Node + Express', 'REST', 'PostgreSQL', 'Docker'],
    resumen:
      'Versión resumida de un sistema municipal. React + TypeScript, Node + Express, REST, PostgreSQL y Docker.',
  },
  {
    clave: 'proyectos',
    pestana: 'Gestión de proyectos',
    etiqueta: 'Mini proyecto, en preparación',
    titulo: 'Gestión de proyectos',
    descripcion:
      'App interna para que el intendente y su equipo sigan el avance, el presupuesto y las novedades de los proyectos de la Municipalidad, y puedan aprobarlos, desaprobarlos o dejarlos en stand by.',
    stack: ['React + TypeScript', 'Node + Express', 'GraphQL', 'PostgreSQL', 'Redis', 'Docker'],
    resumen:
      'Versión resumida de un sistema municipal. React + TypeScript, Node + Express, GraphQL, PostgreSQL, Redis y Docker.',
  },
  {
    clave: 'compras',
    pestana: 'Compras',
    etiqueta: 'Mini proyecto, en preparación',
    titulo: 'Compras',
    descripcion:
      'Gestiona la contratación de proveedores de productos y servicios de la Municipalidad, en dos modalidades: contratación directa, donde los interesados se postulan subiendo la documentación requerida, y subasta, del proyecto completo o por renglones.',
    stack: ['React + TypeScript', 'Node + Express', 'REST', 'PostgreSQL', 'Redis', 'Docker'],
    resumen:
      'Versión resumida de un sistema municipal. React + TypeScript, Node + Express, REST, PostgreSQL, Redis y Docker.',
  },
]
