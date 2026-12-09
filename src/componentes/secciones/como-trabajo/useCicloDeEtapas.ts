import { useState } from 'react'
import { ETAPAS, SEGUNDOS_POR_ETAPA } from '@/contenido/sitio'

/**
 * The "Cómo trabajo" cycle, shared by the hero's card (desktop) and the timeline (phone): the
 * stages move on by themselves, and the fill animation of the open stage's bar is the clock.
 * When it ends, the next stage opens; pausing the bar pauses the cycle, and with reduced
 * motion there is no animation, so it stays still. Choosing a stage by hand stops the cycle.
 */
export function useCicloDeEtapas() {
  const [activa, setActiva] = useState(0)
  const [enPausa, setEnPausa] = useState(false)

  return {
    activa,
    enPausa,
    pausar: setEnPausa,
    /** Opens stage `indice` and stops the cycle there. */
    elegir(indice: number) {
      setActiva(indice)
      setEnPausa(true)
    },
    /** For the open stage's fill bar (give it `key={activa}`, so each stage restarts it). */
    barra: {
      style: {
        animationDuration: `${SEGUNDOS_POR_ETAPA}s`,
        animationPlayState: enPausa ? 'paused' : 'running',
      },
      onAnimationEnd: () => setActiva((actual) => (actual + 1) % ETAPAS.length),
    },
  } as const
}
