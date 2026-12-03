import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DemoCompras } from './demos/DemoCompras'
import { DemoExpediente } from './demos/DemoExpediente'
import { DemoMbta } from './demos/DemoMbta'
import { DemoProyectos } from './demos/DemoProyectos'
import { ProyectosAcordeon } from './ProyectosAcordeon'

const DEMOS = {
  expediente: DemoExpediente,
  mbta: DemoMbta,
  proyectos: DemoProyectos,
  compras: DemoCompras,
}

const fila = (nombre: RegExp) => screen.getByRole('button', { name: nombre })

describe('Proyecto destacado en el celular', () => {
  it('arranca con las cuatro partes cerradas, cada una con su línea de resumen', () => {
    render(<ProyectosAcordeon demos={DEMOS} />)
    for (const nombre of [/^Expediente digital/, /^MBTA/, /^Gestión de proyectos/, /^Compras/]) {
      expect(fila(nombre)).toHaveAttribute('aria-expanded', 'false')
    }
    expect(fila(/^MBTA/)).toHaveTextContent('Altas, bajas y cuentas de Tarjeta Activa')
    expect(screen.queryByRole('button', { name: 'Probar la demo' })).toBeNull()
  })

  it('abre una parte por vez y la demo solo cuando se pide', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosAcordeon demos={DEMOS} />)

    await usuario.click(fila(/^Expediente digital/))
    expect(fila(/^Expediente digital/)).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Sistema de trámites de punta a punta/)).toBeVisible()
    expect(screen.queryByText('Mesa de entradas')).toBeNull()

    await usuario.click(screen.getByRole('button', { name: 'Probar la demo' }))
    expect(screen.getByText('Mesa de entradas')).toBeVisible()
    await usuario.click(screen.getByRole('button', { name: /siguiente área/ }))
    expect(screen.getByText(/Área Legales → Área Técnica/)).toBeVisible()

    await usuario.click(fila(/^Compras/))
    expect(fila(/^Expediente digital/)).toHaveAttribute('aria-expanded', 'false')
    expect(fila(/^Compras/)).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByText('Mesa de entradas')).toBeNull()

    const detalle = document.getElementById(fila(/^Compras/).getAttribute('aria-controls')!)!
    await usuario.click(within(detalle).getByRole('button', { name: 'Probar la demo' }))
    expect(within(detalle).getByRole('button', { name: 'Subasta por renglones' })).toBeVisible()
    await usuario.click(within(detalle).getByRole('button', { name: 'Ocultar la demo' }))
    expect(within(detalle).queryByRole('button', { name: 'Subasta por renglones' })).toBeNull()

    await usuario.click(fila(/^Compras/))
    expect(fila(/^Compras/)).toHaveAttribute('aria-expanded', 'false')
  })
})
