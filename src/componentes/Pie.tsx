import estilos from './Pie.module.css'

export function Pie() {
  return (
    <footer className={estilos.pie}>
      <div className={`contenedor ${estilos.fila}`}>
        <span>Juan Cruz Genovese, 2026</span>
        <a href="#inicio" className={estilos.arriba}>
          Volver arriba
        </a>
      </div>
    </footer>
  )
}
