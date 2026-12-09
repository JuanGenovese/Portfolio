import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { ProyectosDestacados } from './ProyectosDestacados'

beforeAll(() => {
  // jsdom has no IntersectionObserver: the section simply shows.
  vi.stubGlobal('IntersectionObserver', undefined)
  delete (window as { IntersectionObserver?: unknown }).IntersectionObserver
})

const panel = () => screen.getByRole('tabpanel')

describe('Proyecto destacado', () => {
  it('muestra el Expediente y cambia de proyecto con las pestañas y el teclado', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosDestacados />)
    expect(within(panel()).getByRole('heading', { name: 'Expediente digital' })).toBeVisible()
    expect(within(panel()).getByText('En desarrollo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Proyecto destacado' })).toBeInTheDocument()
    expect(
      screen.getByRole('tablist', { name: 'Partes de Prototipo Municipal' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/El proyecto está en desarrollo/)).toBeVisible()
    expect(within(panel()).queryByRole('link')).toBeNull()

    await usuario.click(screen.getByRole('tab', { name: 'Compras Digitales' }))
    expect(within(panel()).getByRole('heading', { name: 'Compras Digitales' })).toBeInTheDocument()
    expect(within(panel()).getByText('En desarrollo')).toBeInTheDocument()

    await usuario.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Expediente digital' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Expediente digital' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('el expediente muestra su stack en chips; el resto, en una línea', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosDestacados />)
    const chips = within(panel()).getByRole('list', { name: 'Tecnologías' })
    expect(within(chips).getAllByRole('listitem')).toHaveLength(6)

    await usuario.click(screen.getByRole('tab', { name: 'MBTA' }))
    expect(within(panel()).queryByRole('list', { name: 'Tecnologías' })).toBeNull()
    expect(
      within(panel()).getByText('React + TypeScript, Node + Express, REST, PostgreSQL y Docker.'),
    ).toBeInTheDocument()
  })

  it('el expediente pasa de área en área y vuelve a empezar', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosDestacados />)
    const pasar = () => usuario.click(within(panel()).getByRole('button', { name: /área|empezar/ }))
    expect(within(panel()).getByText(/Mesa de entradas → Área Legales/)).toBeInTheDocument()
    await pasar()
    await pasar()
    expect(within(panel()).getByText(/Área Técnica → Resolución/)).toBeInTheDocument()
    expect(within(panel()).getByRole('button', { name: 'Volver a empezar' })).toBeInTheDocument()
    await pasar()
    expect(
      within(panel()).getByText('Expediente iniciado en Mesa de entradas.'),
    ).toBeInTheDocument()
  })

  it('MBTA: vincular una vez, y la baja del beneficiario baja la cuenta', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosDestacados />)
    await usuario.click(screen.getByRole('tab', { name: 'MBTA' }))
    await usuario.click(within(panel()).getByRole('button', { name: 'Carla Fernández' }))
    expect(
      within(panel()).getByRole('button', { name: 'Carla Fernández (vinculada)' }),
    ).toBeDisabled()
    expect(within(panel()).getByRole('button', { name: 'Martín Gómez' })).toBeDisabled()
    expect(within(panel()).getByText(/\$ 50\.000/)).toBeInTheDocument()

    await usuario.click(
      within(panel()).getByRole('button', { name: 'Dar de baja Carla Fernández' }),
    )
    expect(within(panel()).getByText(/TA-0031 también pasa a baja/)).toBeVisible()
    expect(within(panel()).getByRole('button', { name: 'Dar de alta TA-0031' })).toBeDisabled()
    expect(
      within(panel()).getByText('Sin depósito: la cuenta no tiene un vínculo activo.'),
    ).toBeVisible()

    // Back in alta, the account still waits for its own alta.
    await usuario.click(
      within(panel()).getByRole('button', { name: 'Dar de alta Carla Fernández' }),
    )
    expect(within(panel()).getByText(/hay que darla de alta a mano/)).toBeVisible()
    await usuario.click(within(panel()).getByRole('button', { name: 'Dar de alta TA-0031' }))
    expect(within(panel()).getByText(/\$ 50\.000/)).toBeInTheDocument()

    await usuario.click(within(panel()).getByRole('button', { name: 'Reiniciar demo' }))
    expect(within(panel()).getByRole('button', { name: 'Martín Gómez' })).toBeEnabled()
  })

  it('Gestión de proyectos: la decisión cambia el chip del proyecto elegido', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosDestacados />)
    await usuario.click(screen.getByRole('tab', { name: 'Gestión de proyectos' }))
    await usuario.click(within(panel()).getByRole('button', { name: /Ciclovía/ }))
    expect(within(panel()).getByRole('progressbar', { name: 'Avance' })).toHaveAttribute(
      'aria-valuenow',
      '30',
    )
    await usuario.click(within(panel()).getByRole('button', { name: 'Desaprobar' }))
    expect(within(panel()).getByRole('button', { name: /Ciclovía/ })).toHaveTextContent(
      'Desaprobado',
    )
    expect(within(panel()).getByText('Ciclovía en avenida principal: desaprobado.')).toBeVisible()
  })

  it('Compras: documentos con barra y renglones con un solo proveedor', async () => {
    const usuario = userEvent.setup()
    render(<ProyectosDestacados />)
    await usuario.click(screen.getByRole('tab', { name: 'Compras Digitales' }))
    for (const documento of ['Propuesta técnica', 'Propuesta económica', 'Certificado fiscal']) {
      await usuario.click(within(panel()).getByRole('button', { name: `Subir ${documento}` }))
    }
    expect(within(panel()).getByText('Postulación completa: lista para evaluar.')).toBeVisible()

    await usuario.click(within(panel()).getByRole('button', { name: 'Subasta por renglones' }))
    const renglon1 = within(panel()).getByRole('group', { name: 'Adjudicar el renglón 1' })
    await usuario.click(within(renglon1).getByRole('button', { name: 'Proveedor A' }))
    await usuario.click(within(renglon1).getByRole('button', { name: 'Proveedor B' }))
    expect(within(panel()).getByText('Adjudicado a Proveedor B')).toBeVisible()
    expect(within(panel()).getByText('Renglones adjudicados: 1 de 3.')).toBeVisible()
  })
})
