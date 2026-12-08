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
    <svg
      aria-hidden="true"
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}
