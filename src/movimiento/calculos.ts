/**
 * The motion engines' math, kept apart from the DOM so it can be tested: which project a scroll
 * lands on, how far a scene has gone, which way it plays on, and how words fall into lines.
 */

/** `valor` kept within [`minimo`, `maximo`]. */
export const acotar = (valor: number, minimo = 0, maximo = 1) =>
  Math.min(maximo, Math.max(minimo, valor))

/** How far `t` is through [`desde`, `hasta`], from 0 (before it) to 1 (past it). */
export const tramo = (t: number, [desde, hasta]: readonly [number, number]) =>
  acotar((t - desde) / (hasta - desde))

/** How far a scroll scene has gone: `desplazado` px into its `recorrido` px, from 0 to 1. */
export const avanceEn = (desplazado: number, recorrido: number) =>
  recorrido > 0 ? acotar(desplazado / recorrido) : 0

/**
 * A scene left halfway plays by itself to the end the scroll was heading to. With no movement
 * (a reload in the middle) it goes to the nearest end.
 */
export const vaHaciaElFinal = (avance: number, scroll: number, anterior: number) =>
  scroll === anterior ? avance >= 0.5 : scroll > anterior

/**
 * With a place every `paso` px from 0 to `ultimo`, the one nearest to `desplazado` px into the
 * stretch.
 */
export const indiceEn = (desplazado: number, paso: number, ultimo: number) =>
  paso > 0 ? acotar(Math.round(desplazado / paso), 0, ultimo) : 0

/**
 * `desplazado` px into a pinned stretch `largo` px long. Positions are rounded to whole px, so
 * the edges allow 1px either way.
 */
export const dentroDelTramo = (desplazado: number, largo: number) =>
  desplazado >= -1 && desplazado <= largo + 1

/**
 * Whether a wheel turn of `delta` px from `scroll` reaches into the stretch between `desde`
 * and `hasta`. Resting on an edge (within 1px) is not being in it: from there only a turn
 * towards the inside does.
 */
export function entraEnElTramo(
  scroll: number,
  delta: number,
  [desde, hasta]: readonly [number, number],
) {
  const destino = scroll + delta
  return Math.min(scroll, destino) < hasta - 1 && Math.max(scroll, destino) > desde + 1
}

/**
 * When the `indice`-th of `total` pieces sets off, spread evenly over [`primera`, `ultima`]:
 * the first piece at `primera`, the last one at `ultima`.
 */
export const escalonado = (
  indice: number,
  total: number,
  [primera, ultima]: readonly [number, number],
) => primera + ((ultima - primera) * indice) / Math.max(1, total - 1)

/**
 * The line each word sits on (0 for the first), from the words' tops in px. Tops within
 * `tolerancia` px of a line's first top share that line, so a few px of baseline jitter
 * (an accent, a different font) do not start a new one.
 */
export function renglones(tops: readonly number[], tolerancia = 4) {
  const redondeados = tops.map((top) => Math.round(top))
  const distintos = [...new Set(redondeados)].sort((a, b) => a - b)
  const inicios: number[] = []
  for (const top of distintos) {
    if (!inicios.length || top - inicios[inicios.length - 1]! > tolerancia) inicios.push(top)
  }
  return redondeados.map((top) =>
    Math.max(0, inicios.filter((inicio) => inicio <= top + tolerancia).length - 1),
  )
}
