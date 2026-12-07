import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { SelectorDeTema } from './SelectorDeTema'

describe('SelectorDeTema', () => {
  afterEach(() => {
    delete document.documentElement.dataset.tema
    localStorage.clear()
  })

  it('arranca en modo oscuro, cambia el tema en <html> y guarda la elección', async () => {
    render(<SelectorDeTema />)
    const boton = screen.getByRole('button', { name: 'Modo oscuro' })
    expect(boton).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(boton)
    expect(document.documentElement.dataset.tema).toBe('claro')
    expect(localStorage.getItem('tema')).toBe('claro')
    expect(boton).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(boton)
    expect(document.documentElement.dataset.tema).toBe('oscuro')
    expect(boton).toHaveAttribute('aria-pressed', 'true')
  })

  it('sigue un tema puesto desde afuera, como el script del <head>', async () => {
    render(<SelectorDeTema />)
    await act(async () => {
      document.documentElement.dataset.tema = 'claro'
    })
    expect(screen.getByRole('button', { name: 'Modo oscuro' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
