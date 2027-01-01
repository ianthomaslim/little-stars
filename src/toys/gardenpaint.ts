/** The colours and the petals of what grows in the garden. */
export type Paint = { main: string; dark: string; light: string }

/** A point on a circle round 0, 0, as it is written in a path. */
export const round = (angle: number, r: number) =>
  `${(Math.sin(angle) * r).toFixed(1)} ${(-Math.cos(angle) * r).toFixed(1)}`

/** A ring of petals as one shape: so many, from here to there, half as wide as `wide` of a turn. */
export function petals(many: number, from: number, to: number, wide: number, turn = 0): string {
  let d = ''
  for (let i = 0; i < many; i++) {
    const a = ((i + turn) / many) * Math.PI * 2
    const bow = from + (to - from) * 0.66
    d += `M${round(a - wide * 0.5, from)}Q${round(a - wide * 1.25, bow)} ${round(a, to)}Q${round(a + wide * 1.25, bow)} ${round(a + wide * 0.5, from)}Z`
  }
  return d
}

export const TULIPS: readonly Paint[] = [
  { main: '#f4567a', dark: '#c02c55', light: '#ff9fb4' },
  { main: '#ffc430', dark: '#dd9200', light: '#ffe58c' },
  { main: '#a874e6', dark: '#7745ba', light: '#d2b1fa' },
  { main: '#ff8a4f', dark: '#d65d1f', light: '#ffc09b' },
]
export const ROSES: readonly Paint[] = [
  { main: '#ff85ad', dark: '#d54b7f', light: '#ffc6d9' },
  { main: '#e63e52', dark: '#a61c33', light: '#ff8c97' },
  { main: '#ffdc9c', dark: '#e0a04e', light: '#fff3d6' },
  { main: '#fdf3f6', dark: '#e3b2c6', light: '#ffffff' },
]
export const SUNS: readonly Paint[] = [
  { main: '#ffcf2e', dark: '#f59a13', light: '#7c4a22' },
  { main: '#ffb52b', dark: '#e67615', light: '#6a3a1c' },
  { main: '#ffe05a', dark: '#f7b21c', light: '#8a5426' },
  { main: '#ff9a3c', dark: '#cf4d1c', light: '#5b2f1a' },
]
/** For balloons, lollipops, stars and hearts. */
export const SWEETS: readonly Paint[] = [
  { main: '#ff6fae', dark: '#c93b7e', light: '#ffd0e4' },
  { main: '#5cb8ff', dark: '#2a7fca', light: '#c9e8ff' },
  { main: '#ffc531', dark: '#d79400', light: '#fff0b8' },
  { main: '#9b7bf2', dark: '#6547bd', light: '#dccfff' },
]
