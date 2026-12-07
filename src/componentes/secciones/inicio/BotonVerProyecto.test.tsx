import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BotonVerProyecto } from './BotonVerProyecto'
import { puedeAnimar } from '@/movimiento/transicionAlProyecto'

describe('BotonVerProyecto', () => {
  it('sin animaciones disponibles es un link común a la sección', () => {
    render(
      <BotonVerProyecto href="#proyecto-destacado">Ver el proyecto destacado</BotonVerProyecto>,
    )
    const link = screen.getByRole('link', { name: 'Ver el proyecto destacado' })
    expect(link).toHaveAttribute('href', '#proyecto-destacado')
    // jsdom cannot animate: the click is left to the browser (it is not cancelled).
    expect(puedeAnimar()).toBe(false)
    expect(fireEvent.click(link)).toBe(true)
  })
})
