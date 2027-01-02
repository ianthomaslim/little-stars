/**
 * A puppy, a kitten or a bunny, seen from the front. It is one drawing for everything it can do: its head, its arms, its
 * body and its tail are moved by the styles of `pet.css`.
 */
import { memo, type ReactNode } from 'react'
import { useBlink } from '../lib/hooks'
import { COATS, EXTRA_BOX, SPOTS, type Coat, type CoatId, type Extra, type Face, type Pet, type Pose } from './petlook'

const INK = '#2b2540'
const ROSE = '#ff9db0'

function Ears({ pet, coat, spotted }: { pet: Pet; coat: Coat; spotted: boolean }) {
  if (pet === 'puppy') {
    const fill = coat.dark
    return (
      <>
        <path
          className="pet-ear is-left"
          d="M58 30C34 24 22 48 24 78C25 98 38 106 47 96C55 86 52 62 64 46Z"
          fill={fill}
        />
        <path
          className="pet-ear is-right"
          d="M142 30C166 24 178 48 176 78C175 98 162 106 153 96C145 86 148 62 136 46Z"
          fill={fill}
        />
      </>
    )
  }
  if (pet === 'kitten')
    return (
      <>
        <g className="pet-ear is-left">
          <path
            d="M46 62L42 10Q43 4 50 8L90 32Z"
            fill={spotted ? coat.dark : coat.main}
            stroke={spotted ? coat.dark : (coat.rim ?? coat.main)}
            strokeWidth={!spotted && coat.rim ? 2.5 : 4}
            strokeLinejoin="round"
          />
          <path d="M53 46L51 20L72 33Z" fill={ROSE} />
        </g>
        <g className="pet-ear is-right">
          <path
            d="M154 62L158 10Q157 4 150 8L110 32Z"
            fill={coat.main}
            stroke={coat.rim ?? coat.main}
            strokeWidth={coat.rim ? 2.5 : 4}
            strokeLinejoin="round"
          />
          <path d="M147 46L149 20L128 33Z" fill={ROSE} />
        </g>
      </>
    )
  return (
    <>
      <g className="pet-ear is-left">
        <path
          d="M66 40C46 16 44 -34 62 -48C82 -52 94 -6 90 34Z"
          fill={spotted ? coat.dark : coat.main}
          stroke={coat.dark}
          strokeWidth={1.5}
        />
        <path d="M70 30C58 8 56 -24 65 -35C76 -32 82 0 81 27Z" fill={ROSE} opacity={0.8} />
      </g>
      <g className="pet-ear is-right">
        <path
          d="M134 40C154 16 156 -34 138 -48C118 -52 106 -6 110 34Z"
          fill={coat.main}
          stroke={coat.dark}
          strokeWidth={1.5}
        />
        <path d="M130 30C142 8 144 -24 135 -35C124 -32 118 0 119 27Z" fill={ROSE} opacity={0.8} />
      </g>
    </>
  )
}

/** What belongs to its kind on the head, under its eyes. */
function Marks({ pet, coat, spotted }: { pet: Pet; coat: Coat; spotted: boolean }) {
  if (spotted)
    return <path d="M108 52C116 34 150 36 152 62C154 84 138 94 124 90C108 86 102 68 108 52Z" fill={coat.dark} />
  if (pet === 'kitten')
    return (
      <g fill="none" stroke={coat.dark} strokeWidth={6} strokeLinecap="round">
        <path d="M100 26V42M86 29L89 42M114 29L111 42" />
        <path d="M44 74L56 77M44 88L56 87M156 74L144 77M156 88L144 87" strokeWidth={5} />
      </g>
    )
  if (pet === 'puppy')
    return <path d="M100 24C107 24 110 34 109 48Q108 66 100 70Q92 66 91 48C90 34 93 24 100 24Z" fill={coat.light} />
  return null
}

/** On dark fur the eyes have a light edge, or nobody would see them. */
function Eyes({ face, still, edge }: { face: Face; still: boolean; edge?: string }) {
  const open = face === 'glad' || face === 'wow' || face === 'no'
  const eyes = useBlink(!still && open)
  if (face === 'asleep')
    return (
      <path
        d="M64 74Q74 83 84 74M116 74Q126 83 136 74"
        fill="none"
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
    )
  if (!open)
    return (
      <path
        d="M64 77Q74 66 84 77M116 77Q126 66 136 77"
        fill="none"
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
    )
  const big = face === 'wow' ? 1.14 : 1
  return (
    <g ref={eyes} className="pet-eyes">
      {[74, 126].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={73} rx={9.5 * big} ry={11.5 * big} fill={INK} stroke={edge} strokeWidth={edge && 2} />
          <circle cx={x + 3.4} cy={68.5} r={3.8} fill="#fff" />
          <circle cx={x - 3.2} cy={77.5} r={1.8} fill="#fff" opacity={0.85} />
        </g>
      ))}
    </g>
  )
}

function Mouth({ pet, face }: { pet: Pet; face: Face }) {
  const nose = pet === 'puppy' ? INK : '#f2708f'
  return (
    <>
      {pet === 'puppy' ? (
        <path
          d="M100 99C93 99 89 93 90 89.500C91 86.500 95 85.500 100 85.500C105 85.500 109 86.500 110 89.500C111 93 107 99 100 99Z"
          fill={nose}
        />
      ) : (
        <path
          d="M100 96.500C97 95 93.500 91 94.500 89C95.500 87.300 104.500 87.300 105.500 89C106.500 91 103 95 100 96.500Z"
          fill={nose}
        />
      )}
      {face === 'eats' ? (
        <ellipse className="pet-chews" cx={100} cy={107} rx={8} ry={5.5} fill="#8c2f4c" />
      ) : face === 'asleep' ? (
        <ellipse cx={100} cy={105.5} rx={4} ry={3.4} fill="#8c2f4c" />
      ) : face === 'no' ? (
        <path d="M90 108Q100 102 110 108" fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
      ) : (
        <>
          <path className="pet-open" d="M90 102Q100 106 110 102Q110 118 100 118.500Q90 118 90 102Z" fill="#8c2f4c" />
          {(pet === 'puppy' || face === 'wow') && (
            <path
              className="pet-tongue"
              d="M94.500 105Q100 107 105.500 105V113Q105 120 100 120Q95 120 94.500 113Z"
              fill="#ff7f9c"
            />
          )}
          <path
            d="M84 101Q92 108 100 99Q108 108 116 101"
            fill="none"
            stroke={INK}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {pet === 'bunny' && (
            <path
              d="M96 103.500H104V110Q104 112 102 112H98Q96 112 96 110Z"
              fill="#fff"
              stroke="#d9cfdf"
              strokeWidth={0.8}
            />
          )}
        </>
      )}
      {pet === 'kitten' && (
        <path
          d="M62 93L40 88M62 99L40 101M138 93L160 88M138 99L160 101"
          fill="none"
          stroke={INK}
          strokeWidth={1.8}
          strokeLinecap="round"
          opacity={0.45}
        />
      )}
    </>
  )
}

function Tail({ pet, coat }: { pet: Pet; coat: Coat }) {
  if (pet === 'bunny')
    return (
      <circle className="pet-tail" cx={146} cy={172} r={16} fill={coat.light} stroke={coat.dark} strokeWidth={1.5} />
    )
  if (pet === 'puppy')
    return (
      <g className="pet-tail" fill="none" strokeLinecap="round">
        {coat.rim && <path d="M136 176C168 174 182 148 172 122" stroke={coat.rim} strokeWidth={21} />}
        <path d="M136 176C168 174 182 148 172 122" stroke={coat.main} strokeWidth={17} />
        <path d="M174 133Q176 127 172 122" stroke={coat.light} strokeWidth={15} />
      </g>
    )
  return (
    <g className="pet-tail" fill="none" strokeLinecap="round">
      {coat.rim && (
        <path d="M134 184C172 190 184 164 172 142C164 126 176 112 188 116" stroke={coat.rim} strokeWidth={18} />
      )}
      <path d="M134 184C172 190 184 164 172 142C164 126 176 112 188 116" stroke={coat.main} strokeWidth={14} />
      <path d="M170 176L180 183M168 138L181 133" stroke={coat.dark} strokeWidth={6} />
      <path d="M183 116Q186 115 188 116" stroke={coat.light} strokeWidth={13} />
    </g>
  )
}

function Worn({ extra, place }: { extra: Extra; place: 'neck' | 'head' }) {
  if (place === 'neck')
    switch (extra) {
      case 'collar':
        return (
          <>
            <path d="M66 113Q100 136 134 113L136 122Q100 147 64 122Z" fill="#e8455a" />
            <circle cx={100} cy={139} r={9} fill="#ffcf3f" stroke="#d99a17" strokeWidth={2} />
            <path d="M94 140H106M100 141V146" stroke="#a66d0c" strokeWidth={2.2} strokeLinecap="round" />
          </>
        )
      case 'scarf':
        return (
          <>
            <path d="M64 112Q100 134 136 112L138 122Q118 138 104 166Q100 170 96 166Q82 138 62 122Z" fill="#2f9fd8" />
            <g fill="#fff" opacity={0.9}>
              <circle cx={82} cy={129} r={3.6} />
              <circle cx={100} cy={134} r={3.6} />
              <circle cx={118} cy={129} r={3.6} />
              <circle cx={92} cy={146} r={3.4} />
              <circle cx={109} cy={146} r={3.4} />
              <circle cx={100} cy={159} r={3} />
            </g>
          </>
        )
      case 'flowers':
        return (
          <g>
            {[
              [70, 119, '#ff8ac0'],
              [84, 128, '#ffcf3f'],
              [100, 132, '#ff7d6e'],
              [116, 128, '#a98bff'],
              [130, 119, '#ffb13d'],
            ].map(([x, y, colour]) => (
              <g key={x} fill={colour as string}>
                {[0, 72, 144, 216, 288].map((turn) => (
                  <ellipse
                    key={turn}
                    cx={x}
                    cy={Number(y) - 5.5}
                    rx={4}
                    ry={5.4}
                    transform={`rotate(${turn} ${x} ${y})`}
                  />
                ))}
                <circle cx={x} cy={y} r={3.2} fill="#fff6c9" />
              </g>
            ))}
          </g>
        )
      default:
        return null
    }
  switch (extra) {
    case 'bow':
      return (
        <g transform="translate(138 28) rotate(18)">
          <path
            d="M0 0L-24 -14Q-29 0 -24 14ZM0 0L24 -14Q29 0 24 14Z"
            fill="#ff5f8f"
            stroke="#d43a6c"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <circle r={7} fill="#ff86ab" stroke="#d43a6c" strokeWidth={2} />
        </g>
      )
    case 'crown':
      return (
        <g transform="translate(100 21)">
          <path
            d="M-28 6L-32 -22L-15 -8L0 -29L15 -8L32 -22L28 6Q0 14 -28 6Z"
            fill="#ffcf3f"
            stroke="#d99a17"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <circle cy={-2} r={4.4} fill="#e8455a" />
          <circle cx={-16} cy={0} r={3.2} fill="#3f8fe0" />
          <circle cx={16} cy={0} r={3.2} fill="#37b56b" />
        </g>
      )
    case 'party':
      return (
        <g transform="translate(100 25)">
          <path d="M-23 4L0 -48L23 4Q0 13 -23 4Z" fill="#8a63e8" />
          <path
            d="M-17 -10Q-2 -4 15 -14L19 -5Q-2 5 -20.500 -1ZM-8 -30Q2 -26 8 -30L11 -23Q0 -18 -11 -23Z"
            fill="#ffd34d"
          />
          <circle cy={-48} r={7} fill="#ff7db0" />
        </g>
      )
    case 'glasses':
      return (
        <g fill="#bfe6ff" fillOpacity={0.28} stroke="#e8455a" strokeWidth={4.6}>
          <circle cx={74} cy={74} r={19} />
          <circle cx={126} cy={74} r={19} />
          <path d="M93 72Q100 67 107 72M55 70L44 64M145 70L156 64" fill="none" strokeLinecap="round" />
        </g>
      )
    default:
      return null
  }
}

/** A splash of mud, never twice the same. */
const MUD = 'M0 -10C5 -13 12 -8 10 -2C14 3 9 10 3 8C0 13 -9 11 -8 4C-14 2 -12 -7 -6 -7C-5 -10 -2 -9 0 -10Z'
function Mud({ mud, from, to }: { mud: readonly number[]; from: number; to: number }) {
  return SPOTS.map(([x, y, size], i) =>
    i >= from && i < to && mud[i] > 0.02 ? (
      <g key={i} transform={`translate(${x} ${y}) rotate(${i * 67}) scale(${size / 10})`} opacity={Math.min(1, mud[i])}>
        <path d={MUD} fill="#7a5230" />
        <ellipse cx={-3} cy={-3} rx={2.6} ry={1.6} fill="#a47a50" />
      </g>
    ) : null,
  )
}

type Props = {
  pet: Pet
  coat: CoatId
  extra?: Extra
  pose?: Pose
  face?: Face
  /** How muddy each of its spots is, from 0 to 1. */
  mud?: readonly number[]
  /** A picture on a button: it does not blink, and nothing of it moves. */
  still?: boolean
  /** In its mouth. */
  holds?: ReactNode
  className?: string
}

const CLEAN: readonly number[] = []

type PartsProps = Omit<Props, 'pose' | 'className'>

/** The pet without the picture around it. */
export function PetParts({
  pet,
  coat: coatId,
  extra = 'none',
  face = 'glad',
  mud = CLEAN,
  still = false,
  holds,
}: PartsProps) {
  const coat: Coat = COATS[coatId]
  const spotted = coatId === 'spotted'
  return (
    <g className="pet-whole">
      <Tail pet={pet} coat={coat} />
      <g className="pet-body">
        <path
          d="M100 96C130 96 142 124 145 152C148 182 136 198 100 198C64 198 52 182 55 152C58 124 70 96 100 96Z"
          fill={coat.main}
          stroke={coat.rim}
          strokeWidth={2.5}
        />
        {spotted && <path d="M58 146C62 130 78 130 80 146C82 160 64 172 56 164Q55 154 58 146Z" fill={coat.dark} />}
        <ellipse cx={64} cy={184} rx={22} ry={15} fill={coat.main} stroke={coat.dark} strokeWidth={1.5} />
        <ellipse cx={136} cy={184} rx={22} ry={15} fill={coat.main} stroke={coat.dark} strokeWidth={1.5} />
        <ellipse cx={100} cy={158} rx={27} ry={34} fill={coat.light} />
        <Mud mud={mud} from={2} to={6} />
      </g>
      <g className="pet-arm is-left">
        <path
          d="M74 130Q84 122 94 130V188Q94 199 83 199Q72 199 72 188Z"
          fill={coat.main}
          stroke={coat.dark}
          strokeWidth={1.5}
        />
        <ellipse cx={83} cy={191} rx={12.5} ry={9} fill={coat.light} />
        <path d="M79 192V198M87 192V198" stroke={coat.dark} strokeWidth={1.8} strokeLinecap="round" />
      </g>
      <g className="pet-arm is-right">
        <path
          d="M106 130Q116 122 126 130L128 188Q128 199 117 199Q106 199 106 188Z"
          fill={coat.main}
          stroke={coat.dark}
          strokeWidth={1.5}
        />
        <ellipse cx={117} cy={191} rx={12.5} ry={9} fill={coat.light} />
        <path d="M113 192V198M121 192V198" stroke={coat.dark} strokeWidth={1.8} strokeLinecap="round" />
      </g>
      <g className="pet-neck">
        <Worn extra={extra} place="neck" />
        <Mud mud={mud} from={7} to={8} />
      </g>
      <g className="pet-head">
        {pet !== 'puppy' && <Ears pet={pet} coat={coat} spotted={spotted} />}
        <path
          d="M100 22C136 22 160 44 160 76C160 106 134 122 100 122C66 122 40 106 40 76C40 44 64 22 100 22Z"
          fill={coat.main}
          stroke={coat.rim}
          strokeWidth={2.5}
        />
        <Marks pet={pet} coat={coat} spotted={spotted} />
        <ellipse cx={100} cy={100} rx={30} ry={19} fill={coat.light} />
        <ellipse cx={54} cy={93} rx={9} ry={6} fill={ROSE} opacity={0.6} />
        <ellipse cx={146} cy={93} rx={9} ry={6} fill={ROSE} opacity={0.6} />
        <Mouth pet={pet} face={face} />
        <Eyes face={face} still={still} edge={coatId === 'black' || spotted ? coat.light : undefined} />
        {pet === 'puppy' && <Ears pet={pet} coat={coat} spotted={spotted} />}
        <Mud mud={mud} from={0} to={2} />
        <Mud mud={mud} from={6} to={7} />
        <Worn extra={extra} place="head" />
        {holds && <g transform="translate(100 116) scale(0.94)">{holds}</g>}
      </g>
    </g>
  )
}

export const PetArt = memo(function PetArt({ pose = 'sit', className = '', ...parts }: Props) {
  return (
    <svg
      viewBox="0 0 200 204"
      className={`pet-art is-${parts.pet} does-${pose} ${parts.still ? 'is-still' : ''} ${className}`}
      aria-hidden="true"
    >
      <PetParts {...parts} />
    </svg>
  )
})

/** What it can wear, alone: for a button. */
export const ExtraArt = ({ extra }: { extra: Extra }) => (
  <svg viewBox={EXTRA_BOX[extra]} aria-hidden="true">
    {extra === 'none' ? (
      <path d="M70 50L130 110M130 50L70 110" stroke="#c9bfd6" strokeWidth={13} strokeLinecap="round" />
    ) : (
      <>
        <Worn extra={extra} place="neck" />
        <Worn extra={extra} place="head" />
      </>
    )}
  </svg>
)
