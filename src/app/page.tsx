import { Contacto } from '@/componentes/secciones/contacto/Contacto'
import { Encabezado } from '@/componentes/secciones/encabezado/Encabezado'
import { EscenaInicio } from '@/componentes/secciones/inicio/EscenaInicio'
import { Inicio } from '@/componentes/secciones/inicio/Inicio'
import { PantallaDeCarga } from '@/componentes/secciones/carga/PantallaDeCarga'
import { Pie } from '@/componentes/secciones/pie/Pie'
import { ProcesoVertical } from '@/componentes/secciones/como-trabajo/ProcesoVertical'
import { ProyectosDestacados } from '@/componentes/secciones/proyectos-destacados/ProyectosDestacados'
import { Trayectoria } from '@/componentes/secciones/trayectoria/Trayectoria'

export default function Pagina() {
  return (
    <>
      <PantallaDeCarga />
      <a href="#contenido" className="saltar">
        Saltar al contenido
      </a>
      <Encabezado />
      <main id="contenido" tabIndex={-1}>
        <EscenaInicio>
          <Inicio />
        </EscenaInicio>
        <ProyectosDestacados />
        {/* Phone only: "Cómo trabajo" as its own screen (on desktop it lives in the hero). */}
        <div className="solo-movil">
          <ProcesoVertical id="como-trabajo-movil" />
        </div>
        <Trayectoria />
        <Contacto />
      </main>
      <Pie />
    </>
  )
}
