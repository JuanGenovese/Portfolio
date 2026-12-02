import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it } from 'vitest'
import { Trayectoria } from './Trayectoria'

beforeAll(() => {
  delete (window as { IntersectionObserver?: unknown }).IntersectionObserver
})

const item = (texto: string) => screen.getByText(texto).closest('li')!

describe('Proyectos personales y experiencia', () => {
  it('el filtro atenúa lo que no usa la tecnología elegida, en las dos secciones', async () => {
    const usuario = userEvent.setup()
    render(<Trayectoria />)
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true')

    await usuario.click(screen.getByRole('button', { name: 'PHP' }))
    expect(screen.getByRole('button', { name: 'PHP' })).toHaveAttribute('aria-pressed', 'true')
    expect(item('IMAYKANA')).toHaveStyle({ opacity: '0.25' })
    expect(item('Asociación Herpetológica Argentina')).toHaveStyle({ opacity: '1' })
    expect(item('CONICET')).toHaveStyle({ opacity: '1' })
    expect(item('Ciudad Inteligente, Municipalidad de Córdoba')).toHaveStyle({ opacity: '0.25' })

    await usuario.click(screen.getByRole('button', { name: 'Todas' }))
    expect(item('IMAYKANA')).toHaveStyle({ opacity: '1' })
  })

  it('cada puesto se abre y se cierra; el actual arranca abierto', async () => {
    const usuario = userEvent.setup()
    render(<Trayectoria />)
    const muni = screen.getByRole('button', { name: /Ciudad Inteligente/ })
    const conicet = screen.getByRole('button', { name: /CONICET/ })
    expect(muni).toHaveAttribute('aria-expanded', 'true')
    expect(
      within(item('Ciudad Inteligente, Municipalidad de Córdoba')).getByText('Actual'),
    ).toBeVisible()
    expect(conicet).toHaveAttribute('aria-expanded', 'false')

    const detalle = document.getElementById(conicet.getAttribute('aria-controls')!)!
    expect(detalle).toHaveAttribute('aria-hidden', 'true')
    expect(detalle).toHaveAttribute('inert')

    await usuario.click(conicet)
    expect(conicet).toHaveAttribute('aria-expanded', 'true')
    expect(detalle).toHaveAttribute('aria-hidden', 'false')
    expect(detalle).not.toHaveAttribute('inert')

    await usuario.click(muni)
    expect(muni).toHaveAttribute('aria-expanded', 'false')
  })

  it('muestra los pendientes entre corchetes, sin inventar nada', () => {
    render(<Trayectoria />)
    expect(screen.getAllByText(/\[Stack a confirmar\]/)).toHaveLength(1)
  })

  it('los repositorios abren en otra pestaña', () => {
    render(<Trayectoria />)
    for (const link of screen.getAllByRole('link', { name: 'Repositorio' })) {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link.getAttribute('href')).toMatch(/^https:\/\/github\.com\//)
    }
  })
})
