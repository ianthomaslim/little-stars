/**
 * The five places of Hide and Seek, behind everything that is part of the question. What is far away ends at the back
 * wall or the horizon, what is near is the ground. The small things in it do a trick when they are touched. None of
 * them is a thing the questions ask about: there is never a second window or another tree.
 */
import { useState, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { SceneId } from '../games/hide'
import { sfx, unlockAudio } from '../lib/sfx'

/** Something in the picture that does a trick when it is touched. */
function Bit({
  className,
  trick,
  sound,
  children,
}: {
  className: string
  trick: string
  sound: () => void
  children: ReactNode
}) {
  const [times, setTimes] = useState(0)
  return (
    <button
      className={`hide-bit ${className}`}
      tabIndex={-1}
      aria-hidden="true"
      onClick={() => {
        unlockAudio()
        sound()
        setTimes(times + 1)
      }}
    >
      <span key={times} className={times > 0 ? trick : ''}>
        {children}
      </span>
    </button>
  )
}

const Pic = ({ id }: { id: EmojiId }) => <img src={emojiUrl(id)} alt="" draggable={false} />

const Sun = () => (
  <Bit className="sun" trick="hide-turn" sound={sfx.boing}>
    <svg viewBox="0 0 60 60">
      <path
        d="M30 2l4 9h-8zM30 58l4-9h-8zM2 30l9 4v-8zM58 30l-9 4v-8zM10 10l9 4-5 5zM50 50l-9-4 5-5zM50 10l-4 9-5-5zM10 50l4-9 5 5z"
        fill="#FFD65C"
        stroke="#FFD65C"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={30} cy={30} r={16} fill="#FFC93C" />
      <circle cx={30} cy={30} r={13} fill="#FFDC73" />
      <path d="M24.500 28.500v1M35.500 28.500v1" stroke="#A9720F" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M25 34q5 4.500 10 0" fill="none" stroke="#A9720F" strokeWidth={2} strokeLinecap="round" />
    </svg>
  </Bit>
)

/** Little flags on a string, all the way across. */
const Bunting = ({ colours }: { colours: readonly string[] }) => (
  <svg className="hide-bunting" viewBox="0 0 1220 40" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M${i * 102 - 4} 4q51 26 102 0`} fill="none" stroke="#fff" strokeWidth={2.4} />
    ))}
    {Array.from({ length: 48 }, (_, i) => {
      // Four on each length of string, hanging from where the string is.
      const t = (0.5 + (i % 4)) / 4
      const x = Math.floor(i / 4) * 102 - 4 + t * 102
      const y = 4 + 52 * t * (1 - t)
      return <path key={i} d={`M${x - 8} ${y}h16l-8 17z`} fill={colours[i % colours.length]} />
    })}
  </svg>
)

function Playroom() {
  return (
    <>
      <div className="hide-far">
        <Bunting colours={['#F58E84', '#FDE28F', '#8FC0F6', '#9FD894', '#C9B8F2']} />
        <div className="hide-ledge">
          <Bit className="on-ledge" trick="hide-hop" sound={sfx.beep}>
            <Pic id="robot" />
          </Bit>
          <Bit className="on-ledge" trick="hide-sway" sound={sfx.boing}>
            <Pic id="teddy" />
          </Bit>
          <Bit className="on-ledge" trick="hide-spin" sound={sfx.whoosh}>
            <Pic id="yoyo" />
          </Bit>
        </div>
        <div className="hide-skirting" />
      </div>
      <div className="hide-near floorboards">
        <Bit className="blocks" trick="hide-hop" sound={sfx.knock}>
          <svg viewBox="0 0 60 46">
            <rect x={4} y={24} width={20} height={20} rx={3.5} fill="#8FC0F6" />
            <rect x={27} y={24} width={20} height={20} rx={3.5} fill="#FDE28F" />
            <rect x={15} y={3} width={20} height={20} rx={3.5} fill="#F58E84" />
            <path d="M14 29.500v9M10 34h8" stroke="#4F93E6" strokeWidth={3} strokeLinecap="round" />
            <circle cx={37} cy={34} r={4.5} fill="none" stroke="#DDA01E" strokeWidth={3} />
            <path d="M21 17l4-8 4 8z" fill="none" stroke="#BF3D38" strokeWidth={2.6} strokeLinejoin="round" />
          </svg>
        </Bit>
        <Bit className="crayons" trick="hide-sway" sound={sfx.tap}>
          <svg viewBox="0 0 60 30">
            <path d="M6 20l30-10 3 7-30 10z" fill="#9C80DF" />
            <path d="M36 10l9-1-6 8z" fill="#C9B8F2" />
            <path d="M20 26h30v-7H20z" fill="#63B866" />
            <path d="M50 26l8-3.500-8-3.500z" fill="#9FD894" />
          </svg>
        </Bit>
      </div>
    </>
  )
}

function Kitchen() {
  return (
    <>
      <div className="hide-far tiles">
        <div className="hide-rail">
          <Bit className="hangs" trick="hide-swing" sound={sfx.ding}>
            <svg viewBox="0 0 30 60">
              <path d="M15 2v26" stroke="#8C84A8" strokeWidth={3.4} strokeLinecap="round" />
              <path d="M5 28h20v5a10 10 0 0 1-20 0z" fill="#A9B2CC" />
              <path d="M8 31q1 6 5 7" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
            </svg>
          </Bit>
          <Bit className="hangs" trick="hide-swing" sound={sfx.ding}>
            <svg viewBox="0 0 30 60">
              <path d="M15 2v22" stroke="#D79F58" strokeWidth={4} strokeLinecap="round" />
              <path
                d="M15 22q-9 14-5 25 5 7 10 0 4-11-5-25zM15 22v29M15 22q-5 14-1 28M15 22q5 14 1 28"
                fill="none"
                stroke="#8C84A8"
                strokeWidth={1.8}
              />
            </svg>
          </Bit>
          <Bit className="hangs" trick="hide-swing" sound={sfx.ding}>
            <svg viewBox="0 0 30 60">
              <path d="M15 2v24" stroke="#5A6079" strokeWidth={4} strokeLinecap="round" />
              <circle cx={15} cy={37} r={13} fill="#5A6079" />
              <circle cx={15} cy={37} r={9.5} fill="#7D86A3" />
            </svg>
          </Bit>
        </div>
        <div className="hide-ledge">
          <Bit className="on-ledge" trick="hide-hop" sound={sfx.knock}>
            <svg viewBox="0 0 40 44">
              <rect x={6} y={12} width={28} height={30} rx={6} fill="#fff" opacity={0.95} />
              <rect x={9} y={22} width={22} height={17} rx={4} fill="#F58E84" />
              <rect x={8} y={4} width={24} height={9} rx={3} fill="#E8584F" />
            </svg>
          </Bit>
          <Bit className="on-ledge" trick="hide-sway" sound={sfx.boing}>
            <Pic id="plant" />
          </Bit>
          <Bit className="on-ledge" trick="hide-hop" sound={sfx.knock}>
            <svg viewBox="0 0 40 44">
              <rect x={6} y={12} width={28} height={30} rx={6} fill="#fff" opacity={0.95} />
              <rect x={9} y={18} width={22} height={21} rx={4} fill="#FDE28F" />
              <rect x={8} y={4} width={24} height={9} rx={3} fill="#4F93E6" />
            </svg>
          </Bit>
        </div>
        <div className="hide-skirting" />
      </div>
      <div className="hide-near checks" />
    </>
  )
}

const Flower = ({ colour, tall = false }: { colour: string; tall?: boolean }) => (
  <svg viewBox="0 0 30 60">
    <path d="M15 58Q16 40 15 20" fill="none" stroke="#3E8F47" strokeWidth={3} strokeLinecap="round" />
    <path d="M15 46q-9-2-10-10 9 0 10 10zM15 40q8-2 9-9-8 0-9 9z" fill="#58AE5B" />
    <g transform={`translate(15 ${tall ? 14 : 18})`}>
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <ellipse key={turn} cx={0} cy={-7.5} rx={4.6} ry={6.5} fill={colour} transform={`rotate(${turn})`} />
      ))}
      <circle r={5} fill={tall ? '#8A5A2B' : '#FFE27A'} />
    </g>
  </svg>
)

const Fence = () => (
  <svg className="hide-fence" viewBox="0 0 400 40" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 16h400M0 28h400" stroke="#F3E6D3" strokeWidth={4.5} />
    {Array.from({ length: 21 }, (_, i) => (
      <path key={i} d={`M${i * 20 + 2} 40V10l5.500-6 5.500 6v30z`} fill="#FFF9EF" stroke="#E3D3BB" strokeWidth={0.9} />
    ))}
  </svg>
)

function Garden() {
  return (
    <>
      <div className="hide-far sky">
        <Sun />
        <svg className="hide-hills" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 62Q60 20 130 52T270 44T400 58V100H0z" fill="#B7E2A0" />
          <path d="M0 80Q80 44 170 72T330 64T400 78V100H0z" fill="#9BD586" />
        </svg>
        <Fence />
        <Bit className="tall-flower one" trick="hide-sway" sound={sfx.boing}>
          <Flower colour="#FFC93C" tall />
        </Bit>
        <Bit className="tall-flower two" trick="hide-sway" sound={sfx.boing}>
          <Flower colour="#FFC93C" tall />
        </Bit>
      </div>
      <div className="hide-near grass">
        <Bit className="flower one" trick="hide-sway" sound={sfx.pop}>
          <Flower colour="#FF9DBB" />
        </Bit>
        <Bit className="flower two" trick="hide-sway" sound={sfx.pop}>
          <Flower colour="#C9B8F2" />
        </Bit>
        <Bit className="ladybug" trick="hide-scoot" sound={sfx.patter}>
          <Pic id="ladybug" />
        </Bit>
      </div>
    </>
  )
}

function Farm() {
  return (
    <>
      <div className="hide-far sky">
        <Sun />
        <svg className="hide-hills" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 56Q90 18 190 48T400 40V100H0z" fill="#CFE7A2" />
          <path d="M0 76Q110 40 230 66T400 62V100H0z" fill="#F2DC8B" />
          <path
            d="M20 100Q70 64 130 60M80 100Q120 70 180 63M150 100Q180 76 232 67M230 100Q240 80 286 66M310 100Q306 80 340 63"
            fill="none"
            stroke="#DFC163"
            strokeWidth={3}
          />
        </svg>
        <Bit className="mill" trick="hide-wind" sound={sfx.whoosh}>
          <svg viewBox="0 0 60 80">
            <path d="M23 34h14l5 44H18z" fill="#FFF7E6" />
            <path d="M23 34h14l1 8H22z" fill="#E9DCC4" />
            <path d="M21 34q9-12 18 0z" fill="#BF3D38" />
            <rect x={26} y={62} width={8} height={16} rx={3} fill="#8D5C48" />
            <g className="hide-sails">
              <path
                d="M30 32L27 6h8zM30 32L56 29v8zM30 32l3 26h-8zM30 32L4 35v-8z"
                fill="#8FC0F6"
                stroke="#4F93E6"
                strokeWidth={1.2}
              />
              <circle cx={30} cy={32} r={3.2} fill="#3370BD" />
            </g>
          </svg>
        </Bit>
        <Bit className="sheep" trick="hide-hop" sound={sfx.baa}>
          <Pic id="sheep" />
        </Bit>
        <Fence />
      </div>
      <div className="hide-near yard">
        <Bit className="puddle" trick="hide-squash" sound={sfx.splash}>
          <svg viewBox="0 0 80 26">
            <ellipse cx={40} cy={14} rx={37} ry={10.5} fill="#9A7248" opacity={0.55} />
            <ellipse cx={40} cy={13} rx={32} ry={8} fill="#8FC9EE" />
            <path
              d="M18 11q8-4 17-3M44 17q9 1 16-3"
              fill="none"
              stroke="#fff"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.7}
            />
          </svg>
        </Bit>
        <Bit className="chick" trick="hide-hop" sound={sfx.cheep}>
          <Pic id="chick" />
        </Bit>
      </div>
    </>
  )
}

function Beach() {
  return (
    <>
      <div className="hide-far sky">
        <Sun />
        <Bit className="gull" trick="hide-swoop" sound={sfx.squawk}>
          <svg viewBox="0 0 60 30">
            <path
              d="M2 12Q14 0 28 13Q30 15 32 13Q46 0 58 12Q46 7 36 18Q30 25 24 18Q14 7 2 12z"
              fill="#fff"
              stroke="#C3CBDC"
              strokeWidth={1.2}
            />
            <path d="M30 20l2.500 4h-5z" fill="#F9A93C" />
          </svg>
        </Bit>
        <div className="hide-sea">
          <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
            <rect width={400} height={60} fill="#5CC0E8" />
            <path
              d="M0 14q20-7 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0"
              fill="none"
              stroke="#9ADDF3"
              strokeWidth={3}
            />
            <path
              d="M-20 32q20-7 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0"
              fill="none"
              stroke="#8AD5F0"
              strokeWidth={3.4}
            />
            <path d="M0 52q25-9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V60H0z" fill="#EAF9FD" />
          </svg>
          <Bit className="whale" trick="hide-dive" sound={sfx.splash}>
            <Pic id="whale" />
          </Bit>
        </div>
      </div>
      <div className="hide-near sand">
        <Bit className="crab" trick="hide-scoot" sound={sfx.patter}>
          <Pic id="crab" />
        </Bit>
        <Bit className="shell" trick="hide-spin" sound={sfx.pop}>
          <Pic id="shell" />
        </Bit>
        <Bit className="star" trick="hide-spin" sound={sfx.pop}>
          <svg viewBox="0 0 50 50">
            <path
              d="M25 6l5.500 12 13 1.500-9.500 9 2.500 13L25 35l-11.500 6.500 2.500-13-9.500-9 13-1.500z"
              fill="#FF9E6B"
              stroke="#FF9E6B"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d="M25 14v4M18 24l3 1M32 24l-3 1M21 33l1.500-3M29 33l-1.500-3"
              stroke="#E87843"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          </svg>
        </Bit>
      </div>
    </>
  )
}

const PLACES: Record<SceneId, () => ReactNode> = {
  playroom: Playroom,
  kitchen: Kitchen,
  garden: Garden,
  farm: Farm,
  beach: Beach,
}

export function HideBackdrop({ scene }: { scene: SceneId }) {
  const Place = PLACES[scene]
  return (
    <div className={`hide-backdrop ${scene}`}>
      <Place />
    </div>
  )
}
