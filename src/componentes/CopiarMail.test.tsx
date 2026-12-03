import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CopiarMail } from './CopiarMail'

describe('Copiar el mail', () => {
  it('copia el mail y lo avisa', async () => {
    const usuario = userEvent.setup()
    const escribir = vi.spyOn(navigator.clipboard, 'writeText')
    render(<CopiarMail email="juancruzgenovese22@gmail.com" />)

    await usuario.click(screen.getByRole('button', { name: 'Copiar el mail' }))
    expect(escribir).toHaveBeenCalledWith('juancruzgenovese22@gmail.com')
    expect(screen.getByRole('button', { name: 'Mail copiado' })).toBeInTheDocument()
    expect(screen.getByText('Mail copiado.')).toBeInTheDocument()
  })

  it('si el navegador no deja copiar, lo dice', async () => {
    const usuario = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('sin permiso'))
    render(<CopiarMail email="juancruzgenovese22@gmail.com" />)

    await usuario.click(screen.getByRole('button', { name: 'Copiar el mail' }))
    expect(screen.getByText('No se pudo copiar el mail.')).toBeInTheDocument()
  })
})
