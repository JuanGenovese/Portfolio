import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Tarjeta3D } from './Tarjeta3D'

/** Mouse or touch, with or without reduced motion. */
function conPantalla({ mouse, sinMovimiento }: { mouse: boolean; sinMovimiento: boolean }) {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta.includes('reduced-motion') ? sinMovimiento : mouse,
    addEventListener() {},
    removeEventListener() {},
  }))
}

function mover(nodo: HTMLElement, pointerType = 'mouse') {
  nodo.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 }) as DOMRect
  // jsdom has no PointerEvent: a MouseEvent with pointerType does the same job here.
  const evento = new MouseEvent('pointermove', { bubbles: true, clientX: 200, clientY: 0 })
  Object.defineProperty(evento, 'pointerType', { value: pointerType })
  fireEvent(nodo, evento)
}

describe('Tarjeta3D', () => {
  it('muestra la tarjeta y deja el volumen fuera de los lectores de pantalla', () => {
    const { container } = render(
      <Tarjeta3D corte={22}>
        <p>Contenido</p>
      </Tarjeta3D>,
    )
    expect(screen.getByText('Contenido')).toBeInTheDocument()
    const decorado = container.querySelectorAll('[aria-hidden="true"]')
    expect(decorado.length).toBe(14) // shadow, 12 edge slices, glare
  })

  it('con mouse se inclina hacia el puntero, sin pasar del ángulo máximo', async () => {
    conPantalla({ mouse: true, sinMovimiento: false })
    const { container } = render(
      <Tarjeta3D corte={22} grados={7}>
        <p>Contenido</p>
      </Tarjeta3D>,
    )
    const envoltura = container.firstElementChild as HTMLElement
    mover(envoltura)
    await vi.waitFor(() => expect(envoltura.dataset.activa).toBe('true'))
    // Top-right corner: it leans up and to the right, at most 7°.
    expect(envoltura.style.getPropertyValue('--rx')).toBe('7.00deg')
    expect(envoltura.style.getPropertyValue('--ry')).toBe('7.00deg')

    fireEvent.pointerLeave(envoltura)
    await vi.waitFor(() => expect(envoltura.dataset.activa).toBe('false'))
    // Back to rest.
    expect(envoltura.style.getPropertyValue('--rx')).toBe('0.00deg')
  })

  it('con movimiento reducido o en pantallas táctiles se queda quieta', async () => {
    conPantalla({ mouse: true, sinMovimiento: true })
    const { container } = render(
      <Tarjeta3D corte={22}>
        <p>Contenido</p>
      </Tarjeta3D>,
    )
    const envoltura = container.firstElementChild as HTMLElement
    mover(envoltura)
    mover(envoltura, 'touch')
    await new Promise((listo) => setTimeout(listo, 50))
    expect(envoltura.dataset.activa).toBe('false')
    expect(envoltura.style.getPropertyValue('--rx')).toBe('0deg')
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
