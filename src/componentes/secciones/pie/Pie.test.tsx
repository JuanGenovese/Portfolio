import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pie } from './Pie'

const reiniciar = vi.hoisted(() => vi.fn())
vi.mock('@/movimiento/cargaInicial', () => ({ reiniciarConCarga: reiniciar }))

describe('Pie', () => {
  it('el ícono de recarga vuelve a empezar todo con la pantalla de carga', async () => {
    render(<Pie />)
    const boton = screen.getByRole('link', { name: 'Volver a empezar desde el inicio' })
    expect(boton).toHaveAttribute('href', '#inicio')
    await userEvent.click(boton)
    expect(reiniciar).toHaveBeenCalledOnce()
  })
})
