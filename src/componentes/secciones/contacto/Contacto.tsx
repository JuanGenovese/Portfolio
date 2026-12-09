import { Fragment } from 'react'
import { CONTACTO } from '@/contenido/trayectoria'
import estilos from './Contacto.module.css'
import { CopiarMail } from './CopiarMail'
import { EscenaContacto } from './EscenaContacto'
import { BrilloDelMouse } from '@/componentes/ui/BrilloDelMouse'
import { Revelar } from '@/componentes/ui/Revelar'
import { Tarjeta3D } from '@/componentes/ui/Tarjeta3D'
import { ID, MARCA_DE_CONTENIDO, MARCA_DE_PIEZA } from '@/movimiento/marcas'

/**
 * One span per word, so the scroll scene can slide each word from the block's layout to the
 * centered one-line layout (escenaContacto.ts). The spaces stay as text: it reads and wraps
 * as plain text.
 */
function Palabras({ texto }: { texto: string }) {
  return texto.split(' ').map((palabra, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className={estilos.palabra} {...MARCA_DE_PIEZA}>
        {palabra}
      </span>
    </Fragment>
  ))
}

export function Contacto() {
  return (
    <Revelar id={ID.contacto} className={`contenedor ${estilos.contacto}`}>
      <EscenaContacto className={estilos.escenario}>
        <Tarjeta3D corte={32} grados={4} tono="oscuro" className={estilos.tarjeta}>
          <div className={`esquina ${estilos.bloque}`}>
            <div aria-hidden="true" className={estilos.puntos} />
            <BrilloDelMouse className={estilos.brillo} />
            <div className={estilos.contenido} {...MARCA_DE_CONTENIDO}>
              <div className={estilos.texto}>
                <p className={`solo-movil ${estilos.etiqueta}`}>Contacto</p>
                <h2 className={`titulo ${estilos.h2}`}>
                  <Palabras texto="¿Buscás un desarrollador Full Stack?" />
                </h2>
                <p className={estilos.bajada}>
                  <Palabras texto="Escribime por mail o por LinkedIn." />
                  <span className="solo-escritorio">
                    {' '}
                    <Palabras texto="Mi código está en GitHub." />
                  </span>
                </p>
              </div>
              <div className={estilos.botones}>
                <a
                  href={CONTACTO.email.href}
                  className={`btn esquina ${estilos.claro}`}
                  {...MARCA_DE_PIEZA}
                >
                  {CONTACTO.email.texto}
                </a>
                <CopiarMail
                  email={CONTACTO.email.texto}
                  className={`solo-movil ${estilos.copiar}`}
                />
                {/* Desktop: plain buttons in the row. Phone: a line of links under the email. */}
                <div className={estilos.redes}>
                  <a
                    href={CONTACTO.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={estilos.borde}
                    {...MARCA_DE_PIEZA}
                  >
                    LinkedIn
                  </a>
                  <a
                    href={CONTACTO.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={estilos.borde}
                    {...MARCA_DE_PIEZA}
                  >
                    GitHub
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Tarjeta3D>
      </EscenaContacto>
    </Revelar>
  )
}
