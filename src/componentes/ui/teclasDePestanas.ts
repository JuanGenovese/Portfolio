/**
 * The tab a key moves to in a row of `total` tabs, from `activa` (WAI-ARIA tabs pattern): the
 * arrows go to the next or the previous one and wrap around at the ends, Home and End go to
 * the first and the last. Undefined for any other key.
 */
export function pestanaDeTecla(tecla: string, activa: number, total: number) {
  const ultima = total - 1
  switch (tecla) {
    case 'ArrowRight':
      return activa === ultima ? 0 : activa + 1
    case 'ArrowLeft':
      return activa === 0 ? ultima : activa - 1
    case 'Home':
      return 0
    case 'End':
      return ultima
    default:
      return undefined
  }
}
