import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ZonaConBrillo } from './ZonaConBrillo'

describe('brillo que sigue al mouse', () => {
  it('mueve la luz con el mouse sin tocar el contenido, y la apaga al salir', () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cuadro) => {
      cuadro(0)
      return 1
    })
    render(
      <ZonaConBrillo id="inicio">
        <p>Contenido</p>
      </ZonaConBrillo>,
    )
    const zona = screen.getByText('Contenido').closest('section')!
    const brillo = screen.getByTestId('brillo')

    fireEvent.mouseMove(zona, { clientX: 120, clientY: 80 })
    expect(brillo.style.getPropertyValue('--mx')).toBe('120px')
    expect(brillo.style.getPropertyValue('--my')).toBe('80px')
    expect(brillo).toHaveAttribute('aria-hidden', 'true')

    fireEvent.mouseLeave(zona)
    expect(brillo.style.getPropertyValue('--mx')).toBe('')
  })
})
