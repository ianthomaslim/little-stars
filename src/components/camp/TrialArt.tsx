/** What is missing at the camp, and what comes of each material that is tried. Ground and walls go on beyond the picture. */
import { useId } from 'react'
import type { Stuff, TrialId } from '../../data/camp'
import { emojiUrl, type EmojiId } from '../../data/emoji'

type Props = { trial: TrialId; stuff: Stuff | null; good: boolean }
type Inner = { stuff: Stuff | null; good: boolean; fill: string }

const Friend = ({
  id,
  x,
  y,
  size,
  className,
}: {
  id: EmojiId
  x: number
  y: number
  size: number
  className?: string
}) => <image href={emojiUrl(id)} x={x} y={y} width={size} height={size} className={className} />
const Grass = ({ y, dark }: { y: number; dark?: boolean }) => (
  <>
    <path d={`M-900 ${y}H1200V900H-900Z`} fill={dark ? '#2f6a4c' : '#7cc65a'} />
    <path d={`M-900 ${y}H1200V${y + 7}H-900Z`} fill={dark ? '#3f8060' : '#93d672'} />
  </>
)
const Drops = ({ at }: { at: readonly (readonly [number, number])[] }) => (
  <g className="camp-drops" fill="#3f9be0">
    {at.map(([x, y], i) => (
      <path key={i} d={`M${x} ${y}q5 8 0 12q-5 -4 0 -12Z`} style={{ animationDelay: `${i * -0.34}s` }} />
    ))}
  </g>
)
const Shivers = ({ x, y }: { x: number; y: number }) => (
  <g className="camp-shivers" stroke="#9fd8f0" strokeWidth={4} strokeLinecap="round" fill="none">
    <path d={`M${x} ${y}q5 6 0 12t0 12M${x + 12} ${y - 4}q5 6 0 12t0 12`} />
  </g>
)

function Roof({ stuff, good, fill }: Inner) {
  return (
    <>
      <Grass y={204} />
      <path d="M160 30L300 212H20Z" fill="#f2994a" />
      <path d="M160 30L300 212H232Z" fill="#e07f2c" />
      <path d="M160 30L60 212H20Z" fill="#ffb26b" />
      <path d="M160 122L222 212H98Z" fill="#5a3b2c" />
      <path d="M160 122L98 212H84Z" fill="#ffd0a0" />
      <path d="M160 122L222 212H236Z" fill="#ffd0a0" />
      <path
        d="M138 66L150 58L162 64L176 60L184 76L178 92L184 100L164 104L150 100L138 104L134 88L140 80Z"
        fill="#5a3b2c"
      />
      <Friend id="bear" x={134} y={160} size={52} className={good ? 'camp-glad' : 'camp-sad'} />
      {stuff && (
        <g className="camp-patch">
          <rect
            x={122}
            y={54}
            width={76}
            height={58}
            rx={6}
            fill={fill}
            stroke="#fff"
            strokeWidth={3}
            transform="rotate(-5 160 83)"
          />
          {stuff === 'paper' && (
            <path
              d="M140 60L148 74L142 84L156 96L150 110"
              stroke="#5a3b2c"
              strokeWidth={5}
              fill="none"
              strokeLinejoin="round"
            />
          )}
        </g>
      )}
      {good ? (
        <g stroke="#3f9be0" strokeWidth={4} strokeLinecap="round" className="camp-bounce">
          <path d="M126 44L116 32M160 40V26M194 42L204 30" />
        </g>
      ) : (
        <Drops
          at={[
            [150, 112],
            [170, 118],
            [160, 106],
          ]}
        />
      )}
    </>
  )
}

function Window({ stuff, good, fill }: Inner) {
  return (
    <>
      <path d="M-900 -900H1200V900H-900Z" fill="#c98d52" />
      <g stroke="#a9713a" strokeWidth={4}>
        {Array.from({ length: 26 }, (_, i) => (
          <path key={i} d={`M-900 ${-340 + i * 36}H1200`} />
        ))}
      </g>
      <path d="M-900 226H1200V900H-900Z" fill="#9a6236" />
      <path d="M-900 226H1200V233H-900Z" fill="#7f4d27" />
      <g>
        <rect x={82} y={24} width={196} height={136} fill="#a9dcf7" />
        <path d="M82 120Q140 92 190 112T278 106V160H82Z" fill="#7cc65a" />
        <path d="M232 112L246 76L260 112Z" fill="#3c8f4e" />
        <circle cx={112} cy={50} r={13} fill="#ffd23d" />
        <Friend id="rabbit" x={156} y={92} size={54} />
      </g>
      {stuff === 'glass' ? (
        <g className="camp-patch">
          <rect x={82} y={24} width={196} height={136} fill="#e6f8ff" opacity={0.28} />
          <path
            d="M104 124L176 38M128 140L214 38"
            stroke="#fff"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
      ) : stuff ? (
        <rect x={82} y={24} width={196} height={136} fill={fill} className="camp-patch" />
      ) : (
        <path
          d="M96 62Q140 48 168 62T226 56M70 92Q120 78 150 92T214 88M88 122Q130 110 158 122T230 116"
          stroke="#fff"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
          className="camp-wind"
        />
      )}
      <rect x={76} y={18} width={208} height={148} rx={5} fill="none" stroke="#7f4d27" strokeWidth={13} />
      <path d="M66 172H294" stroke="#6b3f1f" strokeWidth={13} strokeLinecap="round" />
      <Friend id="bear" x={22} y={150} size={86} className={good ? 'camp-glad' : 'camp-sad'} />
    </>
  )
}

function Bridge({ stuff, good, fill }: Inner) {
  return (
    <>
      <path d="M-900 148H1200V900H-900Z" fill="#a9713a" />
      <path d="M78 148H242L226 900H94Z" fill="#6cc4ee" />
      <path d="M78 148H242L238 186H82Z" fill="#8a5a33" />
      <path d="M81 176Q120 168 160 176T239 176V194Q200 186 160 194T82 194Z" fill="#8fd6f6" />
      <path d="M-900 142H82Q86 158 72 160H-900ZM1200 142H238Q234 158 248 160H1200Z" fill="#7cc65a" />
      {stuff === null && (
        <rect
          x={72}
          y={130}
          width={176}
          height={14}
          rx={5}
          fill="none"
          stroke="#fff"
          strokeWidth={4}
          strokeDasharray="9 8"
        />
      )}
      {good ? (
        <rect x={62} y={128} width={196} height={17} rx={5} fill={fill} className="camp-patch" />
      ) : stuff ? (
        <path
          d={
            stuff === 'paper'
              ? 'M62 130Q96 132 122 168L160 196L198 168Q224 132 258 130V142Q228 144 206 180L160 210L114 180Q92 144 62 142Z'
              : 'M62 128Q96 128 112 172Q160 236 208 172Q224 128 258 128V146Q234 146 222 186Q160 262 98 186Q86 146 62 146Z'
          }
          fill={fill}
          stroke={stuff === 'paper' ? '#c9c2af' : '#c94a52'}
          strokeWidth={2}
          className="camp-patch"
        />
      ) : null}
      <g className={good ? 'camp-walks' : ''}>
        <Friend id="hedgehog" x={6} y={92} size={56} />
      </g>
      <Friend id="house" x={262} y={86} size={62} />
    </>
  )
}

const FLAME = 'M0 0C-26 -8 -24 -34 -8 -50C-8 -40 0 -38 2 -60C20 -44 30 -12 0 0Z'
function Pot({ stuff, good, fill }: Inner) {
  return (
    <>
      <Grass y={206} />
      <path d="M160 24L66 212M160 24L254 212M160 24V84" stroke="#8a5a33" strokeWidth={8} strokeLinecap="round" />
      <g className="camp-flames">
        <path d={FLAME} transform="translate(134 212) scale(1.05)" fill="#ff8a1f" />
        <path d={FLAME} transform="translate(188 212) scale(1)" fill="#ff8a1f" />
        <path d={FLAME} transform="translate(160 214) scale(1.35)" fill="#ffb41f" />
        <path d={FLAME} transform="translate(160 214) scale(0.75)" fill="#ffe27a" />
      </g>
      <path d="M116 214L204 202M116 202L204 214" stroke="#7a4a24" strokeWidth={11} strokeLinecap="round" />
      {stuff === null ? (
        <path
          d="M112 92H208V128Q208 158 160 158T112 128Z"
          fill="rgba(255,255,255,0.35)"
          stroke="#fff"
          strokeWidth={4}
          strokeDasharray="9 8"
        />
      ) : stuff === 'plastic' ? (
        <g className="camp-melts">
          <path
            d="M108 96Q134 112 160 104T214 110Q222 132 204 146Q206 172 198 176Q190 174 188 152Q170 160 152 154Q152 186 142 190Q132 186 134 150Q112 148 108 96Z"
            fill="#6fc3ec"
          />
        </g>
      ) : (
        <g className="camp-patch">
          <path d="M112 92Q112 64 160 64T208 92" stroke="#6b7686" strokeWidth={5} fill="none" />
          <path
            d="M108 90H212V128Q212 160 160 160T108 128Z"
            fill={fill}
            stroke={stuff === 'metal' ? '#7a8698' : '#c9c2af'}
            strokeWidth={3}
          />
          <ellipse cx={160} cy={91} rx={52} ry={9} fill="#e8833a" />
          {stuff === 'paper' && (
            <>
              <path
                d="M108 128L122 112L134 130L150 114L166 132L182 114L198 130L212 116V128Q212 160 160 160T108 128Z"
                fill="#3a2c28"
              />
              <path d={FLAME} transform="translate(128 124) scale(0.8)" fill="#ff8a1f" />
              <path d={FLAME} transform="translate(192 122) scale(0.9)" fill="#ffb41f" />
            </>
          )}
        </g>
      )}
      {good && (
        <path
          d="M138 78q-9 -11 0 -22t0 -22M162 74q-9 -11 0 -22t0 -22M186 78q-9 -11 0 -22t0 -22"
          stroke="#fff"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
          className="camp-steam"
        />
      )}
      <Friend id="panda" x={-2} y={140} size={66} className={good ? 'camp-glad' : ''} />
      <Friend id="fox" x={256} y={140} size={66} className={good ? 'camp-glad' : ''} />
    </>
  )
}

function Blanket({ stuff, good, fill }: Inner) {
  return (
    <>
      <Grass y={190} dark />
      <path d="M58 200V178M262 200V178" stroke="#6b3f1f" strokeWidth={10} strokeLinecap="round" />
      <rect x={40} y={162} width={244} height={20} rx={10} fill="#b9814a" />
      <ellipse cx={82} cy={156} rx={42} ry={15} fill="#fff" />
      <path d="M112 164Q118 122 178 122Q258 124 274 164Z" fill="#a9713a" />
      <g fill="#8f5d2e">
        <ellipse cx={258} cy={142} rx={12} ry={17} />
      </g>
      <Friend id="bear" x={50} y={92} size={74} className={good ? 'camp-sleeps' : 'camp-sad'} />
      {stuff && (
        <path
          d={
            good
              ? 'M108 168Q104 112 176 108Q276 110 288 168V178Q196 190 108 178Z'
              : 'M104 142L150 104L236 100L292 134L286 168Q200 158 112 168Z'
          }
          fill={fill}
          stroke="rgba(40,40,60,0.18)"
          strokeWidth={2.5}
          className="camp-patch"
        />
      )}
      {good ? (
        <g fill="#fff" className="camp-zs">
          <path d="M122 74H142V79L130 92H142V98H121V93L133 80H122Z" />
          <path d="M150 40H178V47L161 65H178V73H149V66L166 48H150Z" />
        </g>
      ) : (
        <>
          <Shivers x={34} y={112} />
          <Shivers x={132} y={92} />
        </>
      )}
    </>
  )
}

const DRAW: Record<TrialId, (props: Inner) => React.JSX.Element> = {
  roof: Roof,
  window: Window,
  bridge: Bridge,
  pot: Pot,
  blanket: Blanket,
}

export function TrialArt({ trial, stuff, good }: Props) {
  const id = useId()
  const Art = DRAW[trial]
  return (
    <svg viewBox="0 0 320 240" className={`camp-trial of-${trial}`} aria-hidden="true">
      <defs>
        {stuff && (
          <pattern id={id} width={48} height={24} patternUnits="userSpaceOnUse">
            {PAINT[stuff]}
          </pattern>
        )}
      </defs>
      <Art key={stuff ?? 'none'} stuff={stuff} good={good} fill={`url(#${id})`} />
    </svg>
  )
}

/** How each material looks, as a tile of 48 by 24. */
const PAINT: Record<Stuff, React.JSX.Element> = {
  plastic: (
    <>
      <rect width={48} height={24} fill="#8fd3f4" />
      <path d="M8 24L20 0M30 24L42 0" stroke="#d3f0fc" strokeWidth={4} />
    </>
  ),
  paper: (
    <>
      <rect width={48} height={24} fill="#fffdf6" />
      <path d="M0 7H48M0 19H48" stroke="#cfe0f0" strokeWidth={2} />
    </>
  ),
  wool: (
    <>
      <rect width={48} height={24} fill="#f0696f" />
      <path
        d="M0 6l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5M0 18l6 5l6 -5l6 5l6 -5l6 5l6 -5l6 5l6 -5"
        stroke="#ffb3ae"
        strokeWidth={3.4}
        fill="none"
        strokeLinejoin="round"
      />
    </>
  ),
  glass: <rect width={48} height={24} fill="#d8f1fa" />,
  wood: (
    <>
      <rect width={48} height={24} fill="#d39a5c" />
      <path d="M0 6Q24 2 48 6M0 15Q20 20 48 15M0 23H48" stroke="#a9713a" strokeWidth={2.4} fill="none" />
    </>
  ),
  metal: (
    <>
      <rect width={48} height={24} fill="#aeb8c6" />
      <path d="M-4 24L20 0H34L10 24Z" fill="#dfe6ee" />
    </>
  ),
}
