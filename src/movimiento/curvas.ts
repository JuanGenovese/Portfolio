/** The page's motion curves, in one place so the whole site keeps one feel. */

/**
 * Cubic ease in and out, for values moved by hand frame by frame (scroll, clip paths): starts
 * and lands softly.
 */
export const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/* Easings for the Web Animations API. */

/** Quick start, long soft landing: what arrives, or hides into its line. */
export const LLEGA = 'cubic-bezier(0.2, 0.7, 0.2, 1)'
/** Slow start, quick middle, soft end: big moves across the screen. */
export const FUERTE = 'cubic-bezier(0.7, 0, 0.2, 1)'
/** Pieces sliding off the screen. */
export const SALE = 'cubic-bezier(0.55, 0, 0.3, 1)'
/** Even in and out. */
export const PAREJA = 'cubic-bezier(0.65, 0, 0.35, 1)'
/** Speeds up and never brakes: thrown off the screen. */
export const ACELERANDO = 'cubic-bezier(0.5, 0, 0.75, 0)'
/** Speeds up gently and never brakes: what quietly goes away. */
export const SE_VA = 'cubic-bezier(0.4, 0, 1, 1)'
