import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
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
    expect(item('Córdoba Ciudad Inteligente')).toHaveStyle({ opacity: '1' })
    expect(item('Chusetts')).toHaveStyle({ opacity: '0.25' })

    await usuario.click(screen.getByRole('button', { name: 'Todas' }))
    expect(item('IMAYKANA')).toHaveStyle({ opacity: '1' })
  })

  it('cada puesto se abre y se cierra; el actual arranca abierto', async () => {
    const usuario = userEvent.setup()
    render(<Trayectoria />)
    const muni = screen.getByRole('button', { name: /Ciudad Inteligente/ })
    const conicet = screen.getByRole('button', { name: /CONICET/ })
    expect(muni).toHaveAttribute('aria-expanded', 'true')
    expect(within(item('Córdoba Ciudad Inteligente')).getByText('Actual')).toBeVisible()
    expect(conicet).toHaveAttribute('aria-expanded', 'false')
    // Only the latest role: another current one starts closed too.
    expect(screen.getByRole('button', { name: /Herpetológica/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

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

  it('no deja pendientes entre corchetes', () => {
    render(<Trayectoria />)
    expect(screen.queryByText(/\[.+\]/)).toBeNull()
  })

  it('cada proyecto lleva a su repositorio, en otra pestaña', () => {
    render(<Trayectoria />)
    const repos = screen.getAllByRole('link', { name: /^Ver repositorio de / })
    for (const link of repos) expect(link).toHaveAttribute('target', '_blank')
    expect(screen.getAllByRole('link', { name: 'Ver repositorio de Chusetts' })[0]).toHaveAttribute(
      'href',
      'https://github.com/santiagorivasjordan/chusetts',
    )
  })

  it('en el celular todos los puestos arrancan cerrados y la formación se pliega', async () => {
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta === '(max-width: 767px)',
      addEventListener() {},
      removeEventListener() {},
    }))
    const usuario = userEvent.setup()
    render(<Trayectoria />)
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: /Ciudad Inteligente/ })).toHaveAttribute(
        'aria-expanded',
        'false',
      ),
    )
    const formacion = screen.getByRole('button', { name: 'Formación' })
    expect(formacion).toHaveAttribute('aria-expanded', 'false')
    await usuario.click(formacion)
    expect(formacion).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('link', { name: 'Ver repositorio de Chusetts' })[0]).toHaveAttribute(
      'href',
      'https://github.com/santiagorivasjordan/chusetts',
    )
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
