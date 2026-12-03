import { CONTACTO } from '@/contenido/trayectoria'
import estilos from './Contacto.module.css'
import { CopiarMail } from './CopiarMail'
import { Revelar } from './Revelar'

export function Contacto() {
  return (
    <Revelar id="contacto" className={`contenedor ${estilos.contacto}`}>
      <div className={`esquina ${estilos.bloque}`}>
        <div aria-hidden="true" className={estilos.puntos} />
        <div aria-hidden="true" className={`derivar ${estilos.mancha}`} />
        <div className={estilos.contenido}>
          <div className={estilos.texto}>
            <p className={`solo-movil ${estilos.etiqueta}`}>Contacto</p>
            <h2 className={`titulo ${estilos.h2}`}>¿Tenés un proyecto en mente?</h2>
            <p className={estilos.bajada}>
              Contame qué necesitás resolver.
              <span className="solo-escritorio"> Escribime por mail o por LinkedIn.</span>
            </p>
          </div>
          <div className={estilos.botones}>
            <a href={CONTACTO.email.href} className={`btn esquina ${estilos.claro}`}>
              {CONTACTO.email.texto}
            </a>
            <CopiarMail email={CONTACTO.email.texto} className={`solo-movil ${estilos.copiar}`} />
            {/* Desktop: plain buttons in the row. Phone: a line of links under the email. */}
            <div className={estilos.redes}>
              <a
                href={CONTACTO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={estilos.borde}
              >
                LinkedIn
              </a>
              <a
                href={CONTACTO.github}
                target="_blank"
                rel="noopener noreferrer"
                className={estilos.borde}
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </Revelar>
  )
}
