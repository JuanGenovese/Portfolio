import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ProcesoVertical } from './ProcesoVertical'

const etapa = (nombre: string) => screen.getByRole('button', { name: nombre })
/** jsdom: React listens to the prefixed event (see ProcesoCard.test.tsx). */
const terminarBarra = () =>
  act(() => {
    fireEvent(
      screen.getByTestId('barra-vertical'),
      new Event('webkitAnimationEnd', { bubbles: true }),
    )
  })

describe('Cómo trabajo en el celular', () => {
  it('arranca en Entender y pasa sola a la etapa siguiente cuando se llena la barra', () => {
    render(<ProcesoVertical id="como-trabajo-movil" />)
    expect(screen.getByRole('heading', { name: 'Cómo trabajo' })).toBeInTheDocument()
    expect(etapa('Entender')).toHaveAttribute('aria-expanded', 'true')
    expect(etapa('Definir')).toHaveAttribute('aria-expanded', 'false')

    terminarBarra()
    expect(etapa('Entender')).toHaveAttribute('aria-expanded', 'false')
    expect(etapa('Definir')).toHaveAttribute('aria-expanded', 'true')
    expect(etapa('Entender').closest('li')).toHaveAttribute('data-estado', 'hecha')
  })

  it('tocar una etapa la abre, cierra la anterior y frena el ciclo', async () => {
    const usuario = userEvent.setup()
    render(<ProcesoVertical id="como-trabajo-movil" />)
    await usuario.click(etapa('Construir'))
    expect(etapa('Construir')).toHaveAttribute('aria-expanded', 'true')
    expect(etapa('Entender')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText(/Desarrollo la base de datos/)).toBeVisible()
    expect(screen.getByTestId('barra-vertical')).toHaveStyle({ animationPlayState: 'paused' })

    const cerrada = document.getElementById(etapa('Entender').getAttribute('aria-controls')!)!
    expect(cerrada).toHaveAttribute('aria-hidden', 'true')
    expect(cerrada).toHaveAttribute('inert')
  })
})
