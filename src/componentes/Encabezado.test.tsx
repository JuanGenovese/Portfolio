import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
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
})
