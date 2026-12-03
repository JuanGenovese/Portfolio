import { Contacto } from '@/componentes/Contacto'
import { Encabezado } from '@/componentes/Encabezado'
import { Inicio } from '@/componentes/Inicio'
import { Pie } from '@/componentes/Pie'
import { ProcesoVertical } from '@/componentes/ProcesoVertical'
import { ProyectosDestacados } from '@/componentes/ProyectosDestacados'
import { Trayectoria } from '@/componentes/Trayectoria'

export default function Pagina() {
  return (
    <>
      <Encabezado />
      <main>
        <Inicio />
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
