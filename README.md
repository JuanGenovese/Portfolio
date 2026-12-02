# portfolio-web

Sitio personal de Juan Cruz Genovese (`juangenovese.tech`). Next.js 16 (App Router) + TypeScript, CSS puro y sin librerías de animación. El diseño sale del artboard "E · Elegida v3" del canvas y de `design/DESIGN.md`.

## Cómo se levanta

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

## Scripts

| Script                                     | Qué hace                                        |
| ------------------------------------------ | ----------------------------------------------- |
| `pnpm dev`                                 | Servidor de desarrollo                          |
| `pnpm build` / `pnpm start`                | Build de producción y servirlo                  |
| `pnpm test`                                | Tests de componentes (Vitest + Testing Library) |
| `pnpm lint` / `typecheck` / `format:check` | Calidad                                         |

## Estructura

```
src/
├── app/            layout (fuentes y metadatos), página y CSS global (tokens, keyframes)
│   └── fuentes/    Archivo e IBM Plex Mono autoalojadas (OFL)
├── componentes/    una sección o pieza interactiva por archivo, con su CSS module
│   └── demos/      las 4 demos ilustrativas; sus reglas en `logica.ts`, sin React
├── contenido/      textos y datos del sitio, separados del diseño
└── pruebas/        setup de Vitest
```

## Decisiones

- **Fuentes autoalojadas** con `next/font/local` (subset latino, OFL): el build no depende de llegar a Google Fonts y el resultado es el mismo que con `next/font/google`.
- **Animaciones como clases globales** (`aparecer`, `derivar`, `latir`, `llenar`, `destello`): los CSS modules renombran los keyframes usados adentro, así que los keyframes viven una sola vez en `globals.css`.
- **La tarjeta "Cómo trabajo" avanza con el `animationend` de su barra**: pausar la barra pausa el avance, y con movimiento reducido no hay animación ni avance.
- **El brillo del mouse escribe variables CSS** con `requestAnimationFrame`, sin re-renderizar React.
- **Ancho como en el canvas:** 1180 px de contenido más el margen lateral (en el canvas las cajas son `content-box`).
- **Menú hamburguesa en celular (< 768 px):** los links se pliegan en un menú que baja debajo de la barra, así el encabezado ocupa una sola línea y queda fijo también en celular.
- **Modo oscuro como principal:** los colores que cambian son variables en `globals.css` (`:root` claro, `[data-tema='oscuro']` oscuro). El servidor arma la página en oscuro y un script mínimo en el `<head>` aplica la elección guardada antes de pintar, así no hay parpadeo. El botón del encabezado cambia el tema y lo guarda en `localStorage`.

## Pendiente de contenido

Todo lo que falta está entre [corchetes] en `src/contenido/`, como en el canvas:

- Los links de "Ver la demo completa" y "Repositorio" del Expediente digital (`src/contenido/proyectos.ts`), cuando la suite esté desplegada.
- El stack de Chusetts.
