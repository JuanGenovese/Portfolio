'use client'

import { useEffect } from 'react'
import { reproducirCarga } from '@/movimiento/cargaInicial'

/** Plays the first-load screen once the page is on screen. Renders nothing. */
export function ControlDeCarga() {
  useEffect(() => {
    void reproducirCarga()
  }, [])
  return null
}
