/** A solid shape in a box of 100 by 100, with light from the left: three shades of one colour make it stand out. */
import { COLORS, type ColorId } from '../data/shapes'
import type { SolidId } from '../data/solids'

/** A face of it: the colour itself, or with some light or some shade on it. */
const Face = ({ d, fill, light = 0 }: { d: string; fill: string; light?: number }) => (
  <>
    <path d={d} fill={fill} />
    {light !== 0 && <path d={d} fill={light > 0 ? '#fff' : '#10102a'} opacity={Math.abs(light)} />}
  </>
)

function faces(solid: SolidId, fill: string) {
  switch (solid) {
    case 'cube':
      return (
        <>
          <Face d="M14 36H64V88H14Z" fill={fill} />
          <Face d="M14 36L36 14H86L64 36Z" fill={fill} light={0.42} />
          <Face d="M64 36L86 14V66L64 88Z" fill={fill} light={-0.26} />
        </>
      )
    case 'cuboid':
      return (
        <>
          <Face d="M4 46H78V82H4Z" fill={fill} />
          <Face d="M4 46L20 28H96L78 46Z" fill={fill} light={0.42} />
          <Face d="M78 46L96 28V64L78 82Z" fill={fill} light={-0.26} />
        </>
      )
    case 'sphere':
      return (
        <>
          <Face d="M50 10A40 40 0 1 1 49.9 10Z" fill={fill} />
          <path d="M84 29A40 40 0 1 1 18 74A46 46 0 0 0 84 29Z" fill="#10102a" opacity={0.2} />
          <ellipse cx={36} cy={31} rx={12} ry={7.5} fill="#fff" opacity={0.62} transform="rotate(-38 36 31)" />
        </>
      )
    case 'cylinder':
      return (
        <>
          <Face d="M20 24V78A30 11 0 0 0 80 78V24Z" fill={fill} />
          <path d="M62 30V88A30 11 0 0 0 80 78V24Z" fill="#10102a" opacity={0.2} />
          <path d="M28 32V84" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
          <ellipse cx={50} cy={24} rx={30} ry={11} fill={fill} />
          <ellipse cx={50} cy={24} rx={30} ry={11} fill="#fff" opacity={0.42} />
        </>
      )
    case 'cone':
      return (
        <>
          <Face d="M50 8L85 79A35 11 0 0 1 15 79Z" fill={fill} />
          <path d="M50 8L85 79A35 11 0 0 1 58 89.6Z" fill="#10102a" opacity={0.2} />
          <path d="M45 28L27 76" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
        </>
      )
    case 'pyramid':
      return (
        <>
          <Face d="M48 10L8 74L58 90Z" fill={fill} light={0.18} />
          <Face d="M48 10L58 90L92 66Z" fill={fill} light={-0.24} />
        </>
      )
  }
}

export function SolidArt({ solid, color }: { solid: SolidId; color: ColorId }) {
  return (
    <g stroke="rgba(20, 20, 50, 0.3)" strokeWidth={1.6} strokeLinejoin="round">
      {faces(solid, COLORS[color])}
    </g>
  )
}
