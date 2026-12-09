import type { ReactNode, SVGProps } from 'react'

/**
 * The page's line icons: paths drawn on a 24px box with the text color, round ends. They are
 * decorative: whatever names the action is on the button or link around them.
 */
export function Icono({
  tamano = 20,
  grosor = 1.8,
  children,
  ...props
}: Omit<SVGProps<SVGSVGElement>, 'width' | 'height' | 'strokeWidth'> & {
  /** Width and height, in px. */
  tamano?: number
  /** Stroke width, in px of the 24px box. */
  grosor?: number
  children: ReactNode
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
      {...props}
    >
      {children}
    </svg>
  )
}
