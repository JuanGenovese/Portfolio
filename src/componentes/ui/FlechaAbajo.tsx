import { Icono } from './Icono'

/** The chevron of a row that opens and closes (each one turns it with CSS when open). */
export function FlechaAbajo({
  tamano = 20,
  grosor = 1.8,
  className,
}: {
  /** Width and height, in px. */
  tamano?: number
  /** Stroke width, in px of its 24px box. */
  grosor?: number
  className?: string
}) {
  return (
    <Icono tamano={tamano} grosor={grosor} className={className}>
      <path d="M6 9l6 6 6-6" />
    </Icono>
  )
}
