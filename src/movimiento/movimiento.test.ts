import { describe, expect, it } from 'vitest'
import { copiaQuieta, mostrarYa, soloDecorado } from './copias'
import { suave } from './curvas'
import {
  CLASE,
  marcaDeCarga,
  marcaDeSalida,
  marcaDeTransicion,
  selectorDeCarga,
  selectorDeSalida,
  selectorDeTransicion,
} from './marcas'

/** Builds an element with the attributes a marker spreads, as React would render them. */
function conMarca(marca: Record<string, string | number>) {
  const nodo = document.createElement('div')
  for (const [nombre, valor] of Object.entries(marca)) nodo.setAttribute(nombre, String(valor))
  return nodo
}

describe('marcas', () => {
  it('cada selector encuentra lo que su marca deja en el markup', () => {
    expect(conMarca(marcaDeTransicion('cv')).matches(selectorDeTransicion('cv'))).toBe(true)
    expect(conMarca(marcaDeTransicion('cv')).matches(selectorDeTransicion())).toBe(true)
    expect(conMarca(marcaDeSalida('derecha', 1)).matches(selectorDeSalida('derecha'))).toBe(true)
    expect(conMarca(marcaDeSalida('derecha', 1)).matches(selectorDeSalida('izquierda'))).toBe(false)
    expect(conMarca(marcaDeCarga('barra')).matches(selectorDeCarga('barra'))).toBe(true)
  })
})

describe('copiaQuieta', () => {
  it('copia sin ids, sin animaciones y con lo que aparece ya visible', () => {
    const original = document.createElement('section')
    original.id = 'real'
    original.innerHTML = `<p id="hijo" style="animation: up 1s">Hola</p><div class="${CLASE.revelar}"></div>`

    const copia = copiaQuieta(original)

    expect(copia.querySelectorAll('[id]')).toHaveLength(0)
    expect(copia.id).toBe('')
    expect(copia.querySelector('p')?.style.animation).toBe('none')
    expect(copia.style.transition).toBe('none')
    expect(copia.querySelector<HTMLElement>(`.${CLASE.revelar}`)?.style.opacity).toBe('1')
    // The real one is untouched.
    expect(original.id).toBe('real')
    expect(original.querySelector('p')?.style.animation).toContain('up')
  })

  it('mostrarYa deja el elemento en su estado final, sin transición', () => {
    const nodo = document.createElement('div')
    mostrarYa(nodo)
    expect(nodo.style).toMatchObject({ opacity: '1', transform: 'none', transition: 'none' })
  })

  it('soloDecorado la saca del foco, del puntero y de los lectores de pantalla', () => {
    const nodo = document.createElement('div')
    soloDecorado(nodo)
    expect(nodo).toHaveAttribute('aria-hidden', 'true')
    expect(nodo).toHaveAttribute('inert')
    expect(nodo.style.pointerEvents).toBe('none')
  })
})

describe('suave', () => {
  it('arranca en 0, pasa por la mitad en 0.5 y termina en 1', () => {
    expect(suave(0)).toBe(0)
    expect(suave(0.5)).toBe(0.5)
    expect(suave(1)).toBe(1)
    expect(suave(0.25)).toBeLessThan(0.25)
    expect(suave(0.75)).toBeGreaterThan(0.75)
  })
})
