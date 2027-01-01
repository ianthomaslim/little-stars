/** A jug of clay: nobody can see what is in it. It comes in three shapes, and none of them tells how much it holds. */
import type { Colour, JugLook } from '../../games/juice'

const PAINTS: Record<Colour, [body: string, dark: string, light: string]> = {
  red: ['#E5484D', '#B32B34', '#F58488'],
  blue: ['#3F7FE0', '#2A59A8', '#86B2F5'],
  yellow: ['#F7BE2D', '#C78F10', '#FFDD80'],
}
const BODIES: Record<JugLook, { body: string; handle: string; spout: string; belt: string }> = {
  round: {
    body: 'M36 22H76Q78 34 90 44Q102 56 102 74Q102 98 78 104H34Q10 98 10 74Q10 56 22 44Q34 34 36 22Z',
    handle: 'M82 34Q116 34 114 60Q112 82 98 84',
    spout: 'M36 22L20 14Q17 11 21 10H46V22Z',
    belt: 'M11 68Q56 80 101 68V78Q56 90 11 78Z',
  },
  high: {
    body: 'M38 14H74L80 96Q80 104 72 104H40Q32 104 32 96Z',
    handle: 'M76 28Q104 28 102 54Q100 78 79 78',
    spout: 'M38 14L24 7Q21 4 25 3H50V14Z',
    belt: 'M34.500 62Q56 70 77.500 62V72Q56 80 34 72Z',
  },
  flat: {
    body: 'M28 48H84Q106 58 106 78Q106 100 84 104H28Q6 100 6 78Q6 58 28 48Z',
    handle: 'M30 50Q32 20 58 20Q82 20 82 50',
    spout: 'M12 64L-2 50Q-4 46 0 46L24 50Z',
    belt: 'M7 74Q56 84 105 74V84Q56 94 7 84Z',
  },
}

export function JugArt({ look, colour }: { look: JugLook; colour: Colour }) {
  const [main, dark, light] = PAINTS[colour]
  const { body, handle, spout, belt } = BODIES[look]
  return (
    <svg viewBox="-4 0 122 108" className="juice-clay" aria-hidden="true">
      <path d={handle} fill="none" stroke={dark} strokeWidth={9} strokeLinecap="round" />
      <path d={spout} fill={dark} />
      <path d={body} fill={main} />
      <path d={belt} fill={light} opacity={0.75} />
      <path d="M30 60Q24 72 30 86" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.4} />
    </svg>
  )
}
