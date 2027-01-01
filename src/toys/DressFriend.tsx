/** Dressing Up: the friends themselves, without anything on: bodies, heads, faces and hair. */
import { use } from 'react'
import { HAIR_COLOURS, SKINS, isChild, type Friend, type Hair, type HairColour } from './dressup'
import { coatOf, FITS, FURS, type Mood } from './dressfit'
import { ARMS, LEG, tube, type Arm } from './dressshape'
import { Ids } from './dressink'

const INK = '#33283f'

const SKULL = 'M-59 66C-60 30 -36 9 0 9C36 9 60 30 59 66C58 98 34 118 0 118C-34 118 -58 98 -59 66Z'
const SKULLS: Partial<Record<Friend, string>> = {
  girl: 'M-51 66C-51 36 -30 19 0 19C30 19 51 36 51 66C51 97 29 117 0 117C-29 117 -51 97 -51 66Z',
  boy: 'M-51 66C-51 36 -30 19 0 19C30 19 51 36 51 66C51 97 29 117 0 117C-29 117 -51 97 -51 66Z',
  cat: 'M-61 70C-61 34 -36 12 0 12C36 12 61 34 61 70C60 100 34 118 0 118C-34 118 -60 100 -61 70Z',
  fox: 'M-60 60C-59 30 -36 10 0 10C36 10 59 30 60 60C64 74 58 82 46 92C32 106 16 119 0 119C-16 119 -32 106 -46 92C-58 82 -64 74 -60 60Z',
  dog: 'M-54 60C-55 28 -34 9 0 9C34 9 55 28 54 60C55 98 34 118 0 118C-34 118 -55 98 -54 60Z',
  elephant: 'M-55 60C-56 28 -34 9 0 9C34 9 56 28 55 60C54 94 32 117 0 117C-32 117 -54 94 -55 60Z',
  frog: 'M-61 80C-61 58 -52 46 -30 42C-12 39 12 39 30 42C52 46 61 58 61 80C60 104 32 118 0 118C-32 118 -60 104 -61 80Z',
}

/** The light on a head, from above. */
const Glow = ({ id, light, main, deep }: { id: string; light: string; main: string; deep: string }) => (
  <radialGradient id={id} cx="0.38" cy="0.26" r="0.86">
    <stop offset="0" stopColor={light} />
    <stop offset="0.42" stopColor={main} />
    <stop offset="0.72" stopColor={main} />
    <stop offset="1" stopColor={deep} />
  </radialGradient>
)

export function FriendShades({ who, skin, hair }: { who: Friend; skin: number; hair: HairColour }) {
  const ids = use(Ids)
  if (isChild(who)) {
    const [main, deep] = SKINS[skin]
    const [strand, dark, shine] = HAIR_COLOURS[hair]
    return (
      <>
        <Glow id={`${ids}-fur`} light={main} main={main} deep={deep} />
        <Glow id={`${ids}-limb`} light={main} main={main} deep={deep} />
        <Glow id={`${ids}-hair`} light={shine} main={strand} deep={dark} />
      </>
    )
  }
  const fur = FURS[who]
  return (
    <>
      <Glow id={`${ids}-fur`} light={fur.light} main={fur.main} deep={fur.deep} />
      <Glow
        id={`${ids}-limb`}
        light={fur.limb ?? fur.main}
        main={fur.limb ?? fur.main}
        deep={fur.limbDeep ?? fur.deep}
      />
    </>
  )
}

// ------------------------------------------------------------ the body

const TORSO =
  'M-21 106C-24 119 -34 124 -37 142C-37 164 -43 184 -43 204C-43 226 -26 238 0 238C26 238 43 226 43 204C43 184 37 164 37 142C34 124 24 119 21 106Z'

export function Legs({ who, skin }: { who: Friend; skin: number }) {
  const ids = use(Ids)
  const { limbDeep } = coatOf(who, skin)
  return (
    <g fill={`url(#${ids}-limb)`}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d={tube(LEG, { wide: [16, 13] })} />
          <path d="M6 289C6 279 14 275 24 275C38 275 46 283 46 291C46 297 42 300 36 300H14C8 300 6 296 6 289Z" />
          {isChild(who) ? null : (
            <path
              d="M31 299v-5M38 298.500v-4"
              stroke={limbDeep}
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
              opacity={0.7}
            />
          )}
        </g>
      ))}
    </g>
  )
}

export function Torso({ who }: { who: Friend }) {
  const ids = use(Ids)
  const soft = isChild(who) ? null : FURS[who].soft
  return (
    <>
      <path d={TORSO} fill={`url(#${ids}-fur)`} />
      {soft && <ellipse cx={0} cy={186} rx={28} ry={41} fill={soft} />}
      {soft && (
        <path
          d="M-4 207q4 4 8 0"
          stroke={FURS[who as 'bear'].deep}
          strokeWidth={2.4}
          strokeLinecap="round"
          fill="none"
          opacity={0.6}
        />
      )}
      {isChild(who) && <Underneath boy={who === 'boy'} />}
    </>
  )
}

/** What the girl and the boy have on when they have nothing else on. */
const Underneath = ({ boy }: { boy: boolean }) => (
  <g>
    <path
      d="M-41 196C-44 210 -40 226 -37 240Q-20 248 -3 240L0 232L3 240Q20 248 37 240C40 226 44 210 41 196Z"
      fill={boy ? '#d9e6fb' : '#ffe3ee'}
    />
    <path
      d="M-27 122Q-25 140 -37 146C-37 166 -42 186 -43 205Q0 214 43 205C42 186 37 166 37 146Q25 140 27 122L18 120Q16 139 0 139Q-16 139 -18 120Z"
      fill="#fff"
    />
    <path d="M-43 199Q0 208 43 199L43 205Q0 214 -43 205Z" fill={boy ? '#bcd3f5' : '#ffc6dc'} />
    <path
      d="M20 128C34 132 36 146 37 160C39 180 42 190 43 205Q32 208 22 209C32 180 30 150 20 128Z"
      fill="#8d8bb5"
      opacity={0.13}
    />
  </g>
)

/** One bare arm, the right one. */
export function BareArm({ arm }: { arm: Arm }) {
  const ids = use(Ids)
  const [x, y] = ARMS[arm][2]
  return (
    <g fill={`url(#${ids}-limb)`}>
      <path d={tube(ARMS[arm], { wide: [12, 9.5], ends: [0.9, 0.5] })} />
      {arm === 'down' ? (
        <>
          <ellipse cx={x + 1} cy={y + 6} rx={11} ry={12.5} />
          <ellipse cx={x - 8} cy={y + 3} rx={4.6} ry={6.4} transform={`rotate(24 ${x - 8} ${y + 3})`} />
        </>
      ) : (
        <>
          <ellipse cx={x + 1} cy={y - 4} rx={11.5} ry={11.5} />
          <ellipse cx={x - 8} cy={y - 7} rx={4.6} ry={6.4} transform={`rotate(-24 ${x - 8} ${y - 7})`} />
        </>
      )}
    </g>
  )
}

export function Tail({ who }: { who: Friend }) {
  if (isChild(who)) return null
  const fur = FURS[who]
  switch (who) {
    case 'rabbit':
      return <circle cx={-46} cy={212} r={15} fill={fur.soft} />
    case 'bear':
      return <circle cx={-46} cy={214} r={11} fill={fur.main} />
    case 'cat':
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M34 220C74 232 96 206 84 176C80 164 88 156 96 158" stroke={fur.main} strokeWidth={15} />
          <path d="M87 190q-3 -7 -4 -12M84 168q0 -6 6 -9" stroke={fur.deep} strokeWidth={15} strokeLinecap="butt" />
        </g>
      )
    case 'dog':
      return (
        <path d="M36 218C62 224 74 206 76 188" fill="none" stroke={fur.main} strokeWidth={14} strokeLinecap="round" />
      )
    case 'fox':
      return (
        <g>
          <path
            d="M26 224C60 244 100 224 102 184C103 168 96 152 86 144C86 168 62 166 44 190C34 204 28 214 26 224Z"
            fill={fur.main}
          />
          <path
            d="M101 190C103 168 96 152 86 144C86 156 80 164 72 170C80 172 86 176 90 184C94 182 98 184 101 190Z"
            fill={fur.soft}
          />
        </g>
      )
    case 'elephant':
      return (
        <g>
          <path d="M36 214C56 216 62 224 64 238" fill="none" stroke={fur.deep} strokeWidth={5} strokeLinecap="round" />
          <path d="M58 236h12l2 12q-8 4 -16 0z" fill="#66799c" />
        </g>
      )
    default:
      return null
  }
}

// ------------------------------------------------------------ the head

/** Ears that stand up or hang down. With a hat on, some of them are drawn once more in front of it. */
export function Ears({ who, skin }: { who: Friend; skin: number }) {
  const ids = use(Ids)
  if (isChild(who)) {
    const [main, deep] = SKINS[skin]
    return (
      <g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <ellipse cx={51} cy={73} rx={9} ry={11} fill={main} />
            <path d="M52 67q5 4 1 11" stroke={deep} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          </g>
        ))}
      </g>
    )
  }
  const fur = FURS[who]
  const skinOf = `url(#${ids}-fur)`
  switch (who) {
    case 'rabbit':
      return (
        <g>
          <path d="M-10 24C-20 -6 -30 -48 -40 -47C-54 -45 -52 2 -38 30Z" fill={fur.main} />
          <path d="M-20 16C-26 -8 -34 -35 -39 -35C-45 -33 -42 4 -33 22Z" fill={fur.inner} />
          <path
            d="M10 24C12 0 18 -30 32 -36C46 -40 62 -22 68 -2C71 8 62 10 55 3C50 -3 46 -8 44 -6C42 4 42 18 38 30Z"
            fill={fur.main}
          />
          <path d="M19 18C21 0 26 -18 34 -22C38 -18 38 4 33 22Z" fill={fur.inner} />
          <path
            d="M35 -25C46 -28 58 -14 64 -1C58 1 53 -10 44 -12C40 -13 38 -20 35 -25Z"
            fill={fur.deep}
            opacity={0.5}
          />
        </g>
      )
    case 'bear':
    case 'panda':
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <circle cx={43} cy={23} r={18.5} fill={who === 'panda' ? fur.limb : fur.main} />
              <circle cx={44} cy={24} r={10.5} fill={fur.inner} />
            </g>
          ))}
        </g>
      )
    case 'cat':
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M14 20C24 4 38 -12 46 -15C53 -17 58 4 60 46Z" fill={fur.main} />
              <path d="M27 19C33 9 41 0 45 -2C49 0 51 14 52 32Z" fill={fur.inner} />
            </g>
          ))}
        </g>
      )
    case 'fox':
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M12 20C24 0 42 -18 50 -20C58 -20 60 14 58 48Z" fill={fur.main} />
              <path d="M36 -8C43 -16 48 -20 51 -20C56 -19 58 -6 59 8Q48 -2 36 -8Z" fill={fur.inner} />
              <path d="M28 18C34 9 40 3 45 2C49 6 51 18 51 32Z" fill={fur.soft} />
            </g>
          ))}
        </g>
      )
    case 'dog':
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M34 18C52 10 72 24 75 52C77 78 70 96 60 95C48 94 50 70 46 52Z" fill={fur.inner} />
              <path d="M52 30C64 38 67 62 62 84C72 76 73 46 60 28Z" fill="#8d5a33" opacity={0.35} />
            </g>
          ))}
        </g>
      )
    case 'elephant':
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M40 24C60 2 98 6 104 40C109 74 92 104 70 102C54 100 48 84 44 70Z" fill={skinOf} />
              <path d="M54 34C66 20 88 22 92 44C95 68 84 88 70 87C60 86 56 72 52 62Z" fill={fur.inner} />
            </g>
          ))}
        </g>
      )
    case 'frog':
      return (
        <g>
          {[-1, 1].map((side) => (
            <circle key={side} cx={side * 29} cy={44} r={21.5} fill={fur.main} />
          ))}
        </g>
      )
  }
}

/** Both eyes. They are looked with, and blink. */
function Eyes({ who, mood, eyes }: { who: Friend; mood: Mood; eyes?: React.Ref<SVGGElement> }) {
  const { x, y, size } = FITS[who].eye
  const closed = mood === 'glad' || mood === 'sleepy'
  return (
    <g transform={`translate(0 ${y})`}>
      <g className={closed ? undefined : 'dressup-eyes'} ref={eyes}>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * x} 0) scale(${size})`}>
            {closed ? (
              <path
                d={mood === 'glad' ? 'M-8.500 3.500Q0 -8.500 8.500 3.500' : 'M-8.500 -1Q0 7.500 8.500 -1'}
                fill="none"
                stroke={INK}
                strokeWidth={4}
                strokeLinecap="round"
              />
            ) : (
              <>
                <ellipse rx={7.4} ry={9.4} fill={INK} />
                <circle cx={2.5} cy={-3.4} r={2.9} fill="#fff" />
                <circle cx={-2.3} cy={3.6} r={1.4} fill="#fff" opacity={0.75} />
              </>
            )}
            {who === 'girl' && mood !== 'sleepy' && (
              <path
                d={`M${side * 6.5} -5.500l${side * 4.5} -3M${side * 7.5} -1.500l${side * 4.8} -1`}
                stroke={INK}
                strokeWidth={2}
                strokeLinecap="round"
              />
            )}
          </g>
        ))}
      </g>
    </g>
  )
}

/** The mouth, its middle at 0, 0: as people have it, or the two little bows under the nose of an animal. */
function Mouth({ mood, people, wide = 1 }: { mood: Mood; people: boolean; wide?: number }) {
  if (mood === 'glad' || mood === 'wow')
    return (
      <g transform={`scale(${wide} 1)`}>
        <path d="M-11 -3Q0 1 11 -3Q11 11 0 11.500Q-11 11 -11 -3Z" fill="#8e2f4a" />
        <path d="M-6.500 7.500Q0 2.500 6.500 7.500Q3 11.500 0 11.500Q-3 11.500 -6.500 7.500Z" fill="#ff8fa0" />
      </g>
    )
  const line = { fill: 'none', stroke: INK, strokeWidth: 3.1, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  if (mood === 'brr') return <path d="M-10 1q2.500 -4 5 0t5 0 5 0 5 0" {...line} />
  if (people || wide > 1) return <path d={`M${-9 * wide} -2Q0 ${7 * wide} ${9 * wide} -2`} {...line} />
  return <path d="M-10 -1Q-5.500 6 0 0Q5.500 6 10 -1" {...line} />
}

const Nose = ({ y, colour = '#4a3444' }: { y: number; colour?: string }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M-7 -3.500Q0 -6.500 7 -3.500Q8 1 0 6Q-8 1 -7 -3.500Z" fill={colour} />
    <ellipse cx={-2} cy={-2.4} rx={2.2} ry={1.2} fill="#fff" opacity={0.5} />
  </g>
)

/** What makes a face the face of a rabbit or a fox. */
function Markings({ who }: { who: Exclude<Friend, 'girl' | 'boy'> }) {
  const fur = FURS[who]
  const whiskers = (colour: string) => (
    <path
      d="M-66 82L-48 84M-65 94L-48 92M66 82L48 84M65 94L48 92"
      stroke={colour}
      strokeWidth={2.4}
      strokeLinecap="round"
      opacity={0.75}
    />
  )
  switch (who) {
    case 'rabbit':
      return (
        <>
          <ellipse cx={0} cy={91} rx={24} ry={17} fill={fur.soft} />
          <path d="M-5 97h10v6.500q0 2 -2 2h-6q-2 0 -2 -2z" fill="#fff" stroke="#d9cbdd" strokeWidth={1} />
          <path d="M0 97.500v7" stroke="#d9cbdd" strokeWidth={1.2} />
          {whiskers('#b9a6c6')}
          <Nose y={82} colour="#f07f9a" />
        </>
      )
    case 'bear':
      return (
        <>
          <ellipse cx={0} cy={92} rx={25} ry={18.5} fill={fur.soft} />
          <Nose y={81} />
        </>
      )
    case 'panda':
      return (
        <>
          {[-1, 1].map((side) => (
            <ellipse
              key={side}
              cx={side * 23}
              cy={66}
              rx={15}
              ry={18.5}
              transform={`rotate(${side * 28} ${side * 23} 66)`}
              fill="#6d648d"
            />
          ))}
          <Nose y={83} />
        </>
      )
    case 'cat':
      return (
        <>
          <path
            d="M-13 13Q-12 22 -11 27M0 11V30M13 13Q12 22 11 27"
            stroke={fur.deep}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M-60 62l10 2M-58 74l9 -1M60 62l-10 2M58 74l-9 -1"
            stroke={fur.deep}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <path
            d="M0 82C10 76 26 84 24 97C22 108 8 110 0 104C-8 110 -22 108 -24 97C-26 84 -10 76 0 82Z"
            fill={fur.soft}
          />
          {whiskers('#fff')}
          <Nose y={84} colour="#e9637c" />
        </>
      )
    case 'dog':
      return (
        <>
          <path d="M8 44C22 38 42 44 44 62C45 76 32 84 20 80C10 76 2 52 8 44Z" fill={fur.inner} opacity={0.85} />
          <ellipse cx={0} cy={92} rx={25} ry={19} fill={fur.soft} />
          <Nose y={81} />
        </>
      )
    case 'fox':
      return (
        <path
          d="M-61 62C-44 60 -30 66 -20 78C-12 86 -4 88 0 88C4 88 12 86 20 78C30 66 44 60 61 62C64 74 58 82 46 92C32 106 16 119 0 119C-16 119 -32 106 -46 92C-58 82 -64 74 -61 62Z"
          fill={fur.soft}
        />
      )
    case 'elephant':
      return (
        <path
          d="M-16 24q16 -7 32 0M-12 33q12 -5 24 0"
          stroke={fur.deep}
          strokeWidth={2.6}
          strokeLinecap="round"
          fill="none"
          opacity={0.55}
        />
      )
    case 'frog':
      return (
        <>
          <path
            d="M-46 88C-40 113 -20 117 0 117C20 117 40 113 46 88C30 99 -30 99 -46 88Z"
            fill={fur.soft}
            opacity={0.9}
          />
          {[-1, 1].map((side) => (
            <circle key={side} cx={side * 29} cy={44} r={15} fill="#fff" />
          ))}
          <path d="M-5 73v.01M5 73v.01" stroke={fur.deep} strokeWidth={4} strokeLinecap="round" />
          <g fill={fur.deep} opacity={0.45}>
            <circle cx={-48} cy={66} r={4} />
            <circle cx={-54} cy={77} r={2.6} />
            <circle cx={49} cy={68} r={3.6} />
          </g>
        </>
      )
  }
}

export function Head({
  who,
  skin,
  mood,
  eyes,
}: {
  who: Friend
  skin: number
  mood: Mood
  eyes?: React.Ref<SVGGElement>
}) {
  const ids = use(Ids)
  const fit = FITS[who]
  const child = isChild(who)
  const cheek = child ? SKINS[skin][2] : FURS[who].cheek
  return (
    <g>
      <path d={SKULLS[who] ?? SKULL} fill={`url(#${ids}-fur)`} />
      {!child && <Markings who={who} />}
      <g fill={cheek} opacity={who === 'panda' || child ? 0.5 : 0.42}>
        <ellipse cx={-38} cy={fit.eye.y + (who === 'frog' ? 38 : 21)} rx={9} ry={6.4} />
        <ellipse cx={38} cy={fit.eye.y + (who === 'frog' ? 38 : 21)} rx={9} ry={6.4} />
      </g>
      <Eyes who={who} mood={mood} eyes={eyes} />
      {child && (
        <>
          <path
            d={`M-4 ${fit.eye.y + 12}q4 4 8 0`}
            fill="none"
            stroke={SKINS[skin][1]}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d={who === 'boy' ? 'M-28 55q8 -4 15 0M28 55q-8 -4 -15 0' : 'M-27 54q7 -4 13 -1M27 54q-7 -4 -13 -1'}
            stroke={SKINS[skin][1]}
            strokeWidth={who === 'boy' ? 3.4 : 2.6}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      {who === 'fox' && <Nose y={87} />}
      {who === 'elephant' ? (
        <>
          <g transform={`translate(27 ${fit.mouth - 4}) scale(0.8)`}>
            <Mouth mood={mood} people />
          </g>
          <path
            d="M-15 64C-16 84 -15 100 -8 110C0 121 16 124 26 118C34 113 36 104 30 101C24 99 22 106 15 105C8 103 13 84 14 64C10 56 -10 56 -15 64Z"
            fill={`url(#${ids}-fur)`}
          />
          <path
            d="M-13 78q6 4 12 2M-12 90q6 4 11 1M-7 102q5 2 9 -3"
            stroke={FURS.elephant.deep}
            strokeWidth={2.4}
            strokeLinecap="round"
            fill="none"
            opacity={0.7}
          />
        </>
      ) : (
        <g transform={`translate(0 ${fit.mouth})`}>
          <Mouth mood={mood} people={child} wide={who === 'frog' ? 1.9 : 1} />
        </g>
      )}
    </g>
  )
}

// ------------------------------------------------------------ hair

/** The hair that hangs behind somebody. */
export function HairBehind({ hair }: { hair: Hair }) {
  const ids = use(Ids)
  const fill = `url(#${ids}-hair)`
  switch (hair) {
    case 'bob':
      return (
        <path
          d="M-58 64C-58 26 -34 8 0 8C34 8 58 26 58 64C60 88 60 102 54 116Q28 124 0 122Q-28 124 -54 116C-60 102 -60 88 -58 64Z"
          fill={fill}
        />
      )
    case 'long':
      return (
        <path
          d="M-58 64C-58 26 -34 8 0 8C34 8 58 26 58 64C60 100 62 140 58 176Q48 190 34 186Q16 194 0 188Q-16 194 -34 186Q-48 190 -58 176C-62 140 -60 100 -58 64Z"
          fill={fill}
        />
      )
    case 'curls':
      return (
        <g fill={fill}>
          <path d={CLOUD} />
        </g>
      )
    default:
      return (
        <path
          d="M-55 62C-55 28 -32 10 0 10C32 10 55 28 55 62C56 76 52 84 46 88L-46 88C-52 84 -56 76 -55 62Z"
          fill={fill}
        />
      )
  }
}

const CLOUD =
  'M-50 98C-64 98 -70 86 -66 77C-78 70 -78 54 -67 48C-74 34 -64 22 -52 23C-50 9 -36 3 -26 9C-18 -3 2 -6 10 4C20 -4 38 0 42 12C56 10 66 22 63 35C76 40 79 56 69 64C76 74 70 92 56 92C48 102 -42 104 -50 98Z'

/** The hair over the forehead, and what hangs down in front. */
export function HairBefore({ hair, hairColour }: { hair: Hair; hairColour: HairColour }) {
  const ids = use(Ids)
  const fill = `url(#${ids}-hair)`
  const [, deep, shine] = HAIR_COLOURS[hairColour]
  const gleam = (d: string) => (
    <path d={d} stroke={shine} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />
  )
  const strand = (d: string) => (
    <path d={d} stroke={deep} strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.6} />
  )
  switch (hair) {
    case 'short':
      return (
        <>
          <path
            d="M-54 70C-60 30 -36 6 2 7C38 7 60 30 54 70C52 62 50 56 46 50C38 50 30 46 24 38C12 50 -14 54 -38 48C-46 54 -51 61 -54 70Z"
            fill={fill}
          />
          <path d="M-4 9C0 -2 10 -6 18 -4C14 0 13 5 14 10Z" fill={fill} />
          {gleam('M-36 26Q-22 15 -4 15')}
          {strand('M24 38Q32 28 30 18M-8 46Q8 40 14 28')}
        </>
      )
    case 'curls':
      return (
        <>
          <path
            d="M-54 70C-62 62 -62 52 -56 46C-62 34 -50 22 -40 24C-36 10 -18 8 -10 14C0 4 20 6 24 15C36 9 50 18 48 30C60 34 62 48 54 54C58 60 57 66 54 70C50 66 48 60 48 54C40 58 32 54 30 46C22 54 8 52 4 44C-4 52 -18 52 -22 44C-28 54 -40 56 -48 52C-48 58 -50 66 -54 70Z"
            fill={fill}
          />
          {gleam('M-40 32q4 -8 12 -7M-10 23q6 -7 14 -4M28 26q8 -3 12 4')}
          {strand('M-22 44q2 -8 10 -8M4 44q2 -9 11 -8M30 46q1 -8 9 -8')}
        </>
      )
    case 'bob':
      return (
        <>
          <path
            d="M-58 104C-62 88 -60 76 -57 62C-58 26 -34 8 0 8C34 8 58 26 57 62C60 76 62 88 58 104C52 100 47 84 46 54Q24 50 0 50Q-24 50 -46 54C-47 84 -52 100 -58 104Z"
            fill={fill}
          />
          {gleam('M-38 30Q-22 18 2 18')}
          {strand('M-26 51Q-24 40 -18 34M-4 50V38M20 51Q20 42 16 34')}
        </>
      )
    case 'long':
      return (
        <>
          <path
            d="M-56 92C-62 60 -58 10 0 8C58 10 62 60 56 92C50 84 48 68 46 58C30 54 14 42 6 28C-6 44 -28 54 -46 58C-48 68 -50 84 -56 92Z"
            fill={fill}
          />
          {gleam('M-42 36Q-30 19 -8 16')}
          {strand('M6 28Q6 18 2 10M24 46Q16 36 14 24M-22 47Q-10 38 -4 27')}
        </>
      )
    case 'plaits':
      return (
        <>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path
                d="M46 80C60 78 68 86 66 96C72 102 71 112 65 117C70 124 68 134 61 138C64 146 60 156 53 158C46 156 43 146 47 138C41 133 41 124 47 117C41 111 41 102 47 96C42 90 42 84 46 80Z"
                fill={fill}
              />
              {strand('M47 96q9 7 19 0M47 117q8 6 18 0M47 138q7 5 14 0')}
              <path d="M44 139q9 6 20 0l-1 7q-9 5 -17 0z" fill="#ff6f9f" />
              <path
                d="M54 146C46 138 38 146 42 152C36 158 46 164 54 154C62 164 72 158 66 152C70 146 62 138 54 146Z"
                fill="#ff8fb8"
              />
              <circle cx={54} cy={150.5} r={3.4} fill="#e9568c" />
            </g>
          ))}
          <path
            d="M-55 84C-62 40 -42 8 0 8C42 8 62 40 55 84C50 78 48 66 47 56C28 52 8 42 0 28C-8 42 -28 52 -47 56C-48 66 -50 78 -55 84Z"
            fill={fill}
          />
          {gleam('M-42 36Q-30 20 -12 17')}
          {strand('M0 28V11M20 45Q12 34 10 22M-20 45Q-12 34 -10 22')}
        </>
      )
    case 'buns':
      return (
        <>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <circle cx={38} cy={8} r={17} fill={fill} />
              {strand('M30 14Q28 0 40 0Q50 2 46 12Q42 18 36 12')}
              <path d="M24 19q10 8 20 -1l4 5q-12 11 -25 2z" fill="#ffd24d" />
            </g>
          ))}
          <path
            d="M-54 72C-59 36 -40 9 0 9C40 9 59 36 54 72C50 66 48 60 47 53C36 54 28 52 20 48C10 53 -10 53 -20 48C-28 52 -36 54 -47 53C-48 60 -50 66 -54 72Z"
            fill={fill}
          />
          {gleam('M-36 32Q-22 20 -2 19')}
          {strand('M-20 48Q-16 38 -10 34M20 48Q18 38 12 34')}
        </>
      )
  }
}
