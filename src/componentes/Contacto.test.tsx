import { render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'
import { Contacto } from './Contacto'

beforeAll(() => {
  delete (window as { IntersectionObserver?: unknown }).IntersectionObserver
})

describe('Contacto', () => {
  it('cada botón lleva a donde corresponde', () => {
    render(<Contacto />)
    expect(screen.getByRole('link', { name: 'juancruzgenovese22@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:juancruzgenovese22@gmail.com',
    )
    const linkedin = screen.getByRole('link', { name: 'LinkedIn' })
    expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/juancruzgenovese/')
    expect(linkedin).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/JuanGenovese',
    )
  })

  it('el título se lee entero aunque vaya palabra por palabra', () => {
    render(<Contacto />)
    expect(
      screen.getByRole('heading', { level: 2, name: '¿Buscás un desarrollador Full Stack?' }),
    ).toBeInTheDocument()
  })
})
