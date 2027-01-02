/** What all pages to print have in common. Measures are in millimetres, on A4. */
export const PAPER = { width: 210, height: 297 }
/** Printers leave the edge white: nothing stands nearer to it than this. */
export const MARGIN = 12
export const WIDE = PAPER.width - 2 * MARGIN

export const INK = '#2b2a4c'
/** To go over with a pencil. */
export const SOFT = '#8d8ba6'
/** A road to stay on. */
export const PALE = '#ece9f5'

export const TEXT = { fontFamily: "'Little Stars Letters', sans-serif", fill: INK } as const
export const TITLE = { fontFamily: 'Fredoka, sans-serif', fontWeight: 600, fill: INK } as const
/** The dashed line for the scissors. */
export const CUT = { fill: 'none', stroke: '#9a98b0', strokeWidth: 0.35, strokeDasharray: '2.2 1.6' } as const
