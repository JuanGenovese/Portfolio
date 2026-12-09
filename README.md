# Juan Cruz Genovese · Portfolio

[![CI](https://github.com/JuanGenovese/Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/JuanGenovese/Portfolio/actions/workflows/ci.yml)

Mi sitio personal como desarrollador Full Stack: **[juancruzgenovese.com](https://www.juancruzgenovese.com)**

![Entiendo el negocio. Construyo el sistema que lo resuelve.](src/app/opengraph-image.png)

Es una sola página que se recorre con el scroll. Al bajar, la portada se transforma en el proyecto destacado, sus pestañas avanzan una por una y la tarjeta de contacto crece hasta ocupar toda la pantalla. Cada módulo del proyecto destacado incluye una demo que se puede probar.

## Tecnologías

- **Next.js** y **React**, con **TypeScript**
- **CSS Modules**, con tema claro y oscuro
- Animaciones hechas a mano con la API nativa del navegador, sin librerías externas
- **Vitest** y **Testing Library** para los tests
- **ESLint** y **Prettier** para mantener el código prolijo

## Cómo está organizado

```
src/
├── app/            Página principal, metadatos y fuentes
├── componentes/
│   ├── secciones/  Una carpeta por cada sección de la página
│   └── ui/         Componentes reutilizables
├── contenido/      Textos y datos del sitio
├── movimiento/     Las animaciones y escenas del scroll
└── tema/           Tema claro y oscuro
```

Algunas decisiones de diseño:

- **El contenido está separado de la vista.** Los textos, proyectos y experiencia viven en `contenido/`, así que actualizar el sitio no requiere tocar los componentes.
- **Las animaciones están separadas de React.** Los componentes solo muestran el contenido, y las escenas del scroll se manejan en `movimiento/`. Así cada parte es más simple de entender y de mantener.
- **Una sola pieza coordina el scroll.** Decide qué animación se reproduce en cada momento, para que dos escenas nunca se pisen ni queden a mitad de camino.
- **Las reglas de negocio de las demos se testean por separado.** Están escritas como funciones independientes de la interfaz, así que se pueden probar sin abrir el navegador.

## Accesibilidad y rendimiento

- Si el sistema pide reducir el movimiento, las animaciones se desactivan y la página se recorre de forma normal.
- Sin JavaScript, todo el contenido sigue visible.
- Se puede navegar completo con el teclado y con lectores de pantalla.
- El tema elegido se recuerda y se aplica antes de que cargue la página, sin parpadeos.
- La página se genera de forma estática y las fuentes se sirven desde el propio sitio, así carga rápido.

## Cómo correrlo

Necesitás Node.js 20.9 o superior y [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev          # abre el sitio en http://localhost:3000
```

| Comando             | Qué hace                         |
| ------------------- | -------------------------------- |
| `pnpm build`        | Genera la versión de producción  |
| `pnpm test`         | Corre los tests                  |
| `pnpm lint`         | Revisa errores comunes de código |
| `pnpm typecheck`    | Revisa los tipos de TypeScript   |
| `pnpm format:check` | Revisa el formato del código     |

Cada cambio que se sube a GitHub pasa por estos mismos controles de forma automática.

## Convenciones

- El código usa nombres en castellano, igual que el contenido del sitio. Los comentarios están en inglés.
- Los commits siguen [Conventional Commits](https://www.conventionalcommits.org/es/).
