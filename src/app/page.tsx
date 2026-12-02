import { Contacto } from '@/componentes/Contacto'
import { Encabezado } from '@/componentes/Encabezado'
import { Inicio } from '@/componentes/Inicio'
import { Pie } from '@/componentes/Pie'
import { ProyectosDestacados } from '@/componentes/ProyectosDestacados'
import { Trayectoria } from '@/componentes/Trayectoria'

export default function Pagina() {
  return (
    <>
      <Encabezado />
      <main>
        <Inicio />
        <ProyectosDestacados />
        <Trayectoria />
        <Contacto />
      </main>
      <Pie />
    </>
  )
}
