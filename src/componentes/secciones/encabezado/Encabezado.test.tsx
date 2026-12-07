import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { Encabezado } from './Encabezado'

describe('Encabezado', () => {
  it('el menú hamburguesa abre y cierra, y se cierra al elegir una sección o con Escape', async () => {
    const usuario = userEvent.setup()
    render(<Encabezado />)
    const boton = screen.getByRole('button', { name: 'Abrir menú' })
    const menu = screen.getByRole('navigation', { name: 'Secciones' })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(boton).toHaveAttribute('aria-controls', menu.id)

    await usuario.click(boton)
    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await usuario.click(screen.getByRole('link', { name: 'Experiencia' }))
    expect(boton).toHaveAttribute('aria-expanded', 'false')

    await usuario.click(boton)
    await usuario.keyboard('{Escape}')
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(boton).toHaveFocus()
  })

  it('con el menú abierto, el contenido de atrás queda fuera del teclado', async () => {
    const usuario = userEvent.setup()
    render(
      <>
        <Encabezado />
        <main data-testid="principal" />
        <footer data-testid="pie" />
      </>,
    )
    const principal = screen.getByTestId('principal')
    const pie = screen.getByTestId('pie')

    await usuario.click(screen.getByRole('button', { name: 'Abrir menú' }))
    expect(principal).toHaveAttribute('inert')
    expect(pie).toHaveAttribute('inert')

    await usuario.keyboard('{Escape}')
    expect(principal).not.toHaveAttribute('inert')
    expect(pie).not.toHaveAttribute('inert')
  })

  it('en el celular el menú trae las secciones en orden, el tema y el CV', async () => {
    const usuario = userEvent.setup()
    render(<Encabezado />)
    const menu = screen.getByRole('navigation', { name: 'Secciones' })
    const enOrden = ['Proyecto destacado', 'Cómo trabajo', 'Proyectos y experiencia', 'Contacto']
    const links = within(menu)
      .getAllByRole('link')
      .map((link) => link.textContent)
      .filter((texto) => enOrden.includes(texto ?? ''))
    expect(links.slice(-4)).toEqual(enOrden)
    // The phone link goes to the phone section (on desktop the card lives in the hero).
    expect(
      within(menu)
        .getAllByRole('link', { name: 'Cómo trabajo' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['#como-trabajo', '#como-trabajo-movil'])

    await usuario.click(screen.getByRole('button', { name: 'Abrir menú' }))
    expect(document.body.style.overflow).toBe('hidden')
    await usuario.click(within(menu).getByRole('button', { name: 'Claro' }))
    expect(document.documentElement.dataset.tema).toBe('claro')
    expect(within(menu).getByRole('button', { name: 'Claro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await usuario.keyboard('{Escape}')
    expect(document.body.style.overflow).toBe('')
  })
})

afterEach(() => {
  delete document.documentElement.dataset.tema
  localStorage.clear()
})
