import type { CSSProperties } from 'react'
import { ID, marcaDeCarga } from '@/movimiento/marcas'
import { ControlDeCarga } from './ControlDeCarga'
import estilos from './PantallaDeCarga.module.css'

/** Slices of the file icon's edge, 1px each, from the face backwards. */
const CAPAS = [1, 2, 3, 4, 5, 6]

/**
 * First-load screen: a glowing 3D file in the middle while the page gets ready, then pulled
 * into the bottom-left corner, where it becomes a loading bar with its percentage. It is in
 * the server HTML, so it covers the page from the first paint; cargaInicial.ts plays it.
 * Without JavaScript it never shows (see the <noscript> below).
 */
export function PantallaDeCarga() {
  return (
    <>
      <div id={ID.carga} className={estilos.carga} aria-hidden="true">
        <div className={estilos.icono} {...marcaDeCarga('icono')}>
          <div className={estilos.cuerpo} {...marcaDeCarga('cuerpo')}>
            {CAPAS.map((capa) => (
              <div
                key={capa}
                className={estilos.canto}
                {...marcaDeCarga('canto')}
                style={{ '--capa': capa } as CSSProperties}
              />
            ))}
            <div className={estilos.cara} {...marcaDeCarga('cara')}>
              <span className={estilos.linea} />
              <span className={estilos.linea} />
              <span className={estilos.linea} />
              <span className={estilos.pliegue} />
            </div>
            <div className={estilos.caraBarra} {...marcaDeCarga('cara-barra')} />
          </div>
        </div>
        <div className={estilos.barra} {...marcaDeCarga('barra')} />
        <p className={`titulo ${estilos.porcentaje}`} {...marcaDeCarga('porcentaje')}>
          0%
        </p>
      </div>
      <noscript>
        <style>
          {
            '#carga{display:none}html{overflow:auto!important}.aparecer{animation-play-state:running!important}'
          }
        </style>
      </noscript>
      <ControlDeCarga />
    </>
  )
}
