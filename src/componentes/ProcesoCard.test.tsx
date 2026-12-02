import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ProcesoCard } from './ProcesoCard'

const pestana = (nombre: string) => screen.getByRole('tab', { name: new RegExp(nombre) })
/**
 * jsdom's styles have no `animation` property, so React listens to the prefixed event
 * there. Browsers fire `animationend`; here we fire what React is listening to.
 */
const terminarBarra = () =>
  act(() => {
    fireEvent(
      screen.getByTestId('barra-activa'),
      new Event('webkitAnimationEnd', { bubbles: true }),
    )
  })

describe('Cómo trabajo', () => {
  it('arranca en Entender y avanza cuando la barra termina de llenarse', () => {
    render(<ProcesoCard />)
    expect(pestana('Entender')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent(/Relevo con el cliente/)

    terminarBarra()
    expect(pestana('Definir')).toHaveAttribute('aria-selected', 'true')
    terminarBarra()
    terminarBarra()
    terminarBarra()
    // After the last stage it starts over.
    expect(pestana('Entender')).toHaveAttribute('aria-selected', 'true')
  })

  it('se pausa al pasar el mouse y sigue al salir', () => {
    render(<ProcesoCard />)
    const tarjeta = screen.getByRole('tablist').closest('#como-trabajo')!
    const estado = () => screen.getByTestId('barra-activa').style.animationPlayState

    expect(estado()).toBe('running')
    fireEvent.mouseEnter(tarjeta)
    expect(estado()).toBe('paused')
    fireEvent.mouseLeave(tarjeta)
    expect(estado()).toBe('running')
  })

  it('tocar una etapa la elige y deja la tarjeta en pausa', async () => {
    render(<ProcesoCard />)
    await userEvent.click(pestana('Construir'))
    expect(pestana('Construir')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent(/base de datos, el backend/)
    expect(screen.getByTestId('barra-activa').style.animationPlayState).toBe('paused')
  })

  it('se maneja con el teclado como un tablist', async () => {
    const usuario = userEvent.setup()
    render(<ProcesoCard />)
    await usuario.tab()
    expect(pestana('Entender')).toHaveFocus()
    await usuario.keyboard('{ArrowLeft}')
    expect(pestana('Entregar')).toHaveFocus()
    expect(pestana('Entregar')).toHaveAttribute('aria-selected', 'true')
    await usuario.keyboard('{Home}')
    expect(pestana('Entender')).toHaveFocus()
    // Only the active tab is in the tab order.
    expect(screen.getAllByRole('tab').filter((t) => t.tabIndex === 0)).toHaveLength(1)
  })
})
