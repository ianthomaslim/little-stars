/**
 * Everybody who walks through a maze, drawn so that the head can turn and the
 * feet can trot: a little round animal, seen from the front and a little from
 * above. They share the same bones, and `pose` moves all of them.
 */
import { memo, type ReactNode } from 'react'
import type { WalkerId } from '../../data/mazePlaces'
import { useBlink } from '../../lib/hooks'

type Look = {
  fur: string
  dark: string
  light: string
  paw: string
  /** Behind the head. */
  ears: ReactNode
  /** Behind everything. */
  tail?: ReactNode
  /** On the head, under the face. */
  marks?: ReactNode
  /** Mouth and nose: in place of the usual ones. */
  snout?: ReactNode
  nose?: string
  eyes?: number
}

const roundEars = (fill: string, inner: string, r = 11, dx = 23, y = 19) => (
  <>
    <circle cx={50 - dx} cy={y} r={r} fill={fill} />
    <circle cx={50 + dx} cy={y} r={r} fill={fill} />
    <circle cx={50 - dx + 1} cy={y + 1} r={r * 0.56} fill={inner} />
    <circle cx={50 + dx - 1} cy={y + 1} r={r * 0.56} fill={inner} />
  </>
)

const LOOKS: Record<Exclude<WalkerId, 'bee' | 'penguin'>, Look> = {
  bear: {
    fur: '#b5733f',
    dark: '#8f5528',
    light: '#f3d6ac',
    paw: '#8f5528',
    ears: roundEars('#b5733f', '#e5ab78'),
  },
  polar: {
    fur: '#fbfdff',
    dark: '#c9d8ee',
    light: '#ffffff',
    paw: '#d5e1f2',
    ears: roundEars('#eef4fc', '#f5c3cc', 9.5),
    marks: <path d="M20 47a30 27 0 0 0 60 0 32 34 0 0 1-60 0z" fill="#dfe9f6" />,
    nose: '#39415a',
  },
  rabbit: {
    fur: '#dccfc4',
    dark: '#b9a798',
    light: '#fffaf4',
    paw: '#c5b4a5',
    ears: (
      <>
        <ellipse cx={37} cy={5} rx={8} ry={21} fill="#dccfc4" transform="rotate(-9 37 20)" />
        <ellipse cx={63} cy={5} rx={8} ry={21} fill="#dccfc4" transform="rotate(9 63 20)" />
        <ellipse cx={37} cy={6} rx={4} ry={14} fill="#ffc2c9" transform="rotate(-9 37 20)" />
        <ellipse cx={63} cy={6} rx={4} ry={14} fill="#ffc2c9" transform="rotate(9 63 20)" />
      </>
    ),
    nose: '#ef8699',
  },
  kitten: {
    fur: '#f8ac52',
    dark: '#dd8430',
    light: '#fff2de',
    paw: '#fff2de',
    ears: (
      <>
        <path d="M21 32C18 16 20 6 24 5s16 7 20 14zM79 32C82 16 80 6 76 5s-16 7-20 14z" fill="#f8ac52" />
        <path d="M25 25c-1-7-.5-12 1-12.500s7 3.5 10 7zM75 25c1-7 .5-12-1-12.500s-7 3.5-10 7z" fill="#ffc4b2" />
      </>
    ),
    tail: <path d="M70 80c16 2 20-10 14-20" stroke="#f8ac52" strokeWidth={7} fill="none" strokeLinecap="round" />,
    marks: <path d="M50 13v10M41 14.500l2 8M59 14.500l-2 8" stroke="#dd8430" strokeWidth={3.6} strokeLinecap="round" />,
    nose: '#ea6c80',
  },
  puppy: {
    fur: '#f1cf9e',
    dark: '#a56c3a',
    light: '#fffaf0',
    paw: '#fffaf0',
    ears: null,
    tail: <path d="M71 78c11-1 15-8 15-16" stroke="#a56c3a" strokeWidth={7} fill="none" strokeLinecap="round" />,
    marks: (
      <>
        <path d="M58 13.500C72 14 81 26 81 40c0 6-2 11-5 15-10-2-19-12-18-41z" fill="#c98f58" opacity={0.75} />
        <path
          d="M26 19c-12 1-18 14-16 30 1 7 9 8 12 1 3-9 4-20 10-27zM74 19c12 1 18 14 16 30-1 7-9 8-12 1-3-9-4-20-10-27z"
          fill="#a56c3a"
        />
      </>
    ),
    nose: '#3a2a20',
  },
  mouse: {
    fur: '#aeb4c6',
    dark: '#868da3',
    light: '#f1f3f9',
    paw: '#ffc2c9',
    ears: roundEars('#aeb4c6', '#ffc2c9', 15, 27, 20),
    tail: <path d="M70 82c14 4 22-4 18-14" stroke="#f0a7b2" strokeWidth={3.4} fill="none" strokeLinecap="round" />,
    nose: '#ef8699',
  },
  mole: {
    fur: '#85695b',
    dark: '#6b5347',
    light: '#a88c7c',
    paw: '#ffab9f',
    ears: null,
    eyes: 3.3,
    snout: (
      <>
        <path d="M37 54c0-8 6-12 13-12s13 4 13 12-6 11-13 11-13-3-13-11z" fill="#f8e2d4" />
        <ellipse cx={50} cy={47} rx={9} ry={7} fill="#ff7d95" />
        <ellipse cx={47.5} cy={44.5} rx={3.2} ry={1.9} fill="#ffd3dc" />
        <path d="M44 57.500c2 3 5 3 6 .5 1 2.5 4 2.5 6-.5" className="maze-mouth" />
        <path d="M36 51l-9-2M36 55l-9 2M64 51l9-2M64 55l9 2" className="maze-whiskers" />
      </>
    ),
  },
}

const WHISKERS = <path d="M33 48l-12-3M33 52l-12 2M67 48l12-3M67 52l12 2" className="maze-whiskers" />

function Eyes({ size = 4.3, apart = 12.5, y = 38 }: { size?: number; apart?: number; y?: number }) {
  const eyes = useBlink()
  return (
    <g ref={eyes} className="maze-eyes">
      {[50 - apart, 50 + apart].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={size} fill="#2b211d" />
          <circle cx={x + size * 0.34} cy={y - size * 0.38} r={size * 0.36} fill="#fff" />
        </g>
      ))}
      <path d={[50 - apart, 50 + apart].map((x) => `M${x - 5} ${y + 2}q5-7 10 0`).join('')} className="maze-laughing" />
    </g>
  )
}

const Cheeks = () => (
  <g fill="#ff9d94" opacity={0.6}>
    <ellipse cx={29.5} cy={47} rx={4.6} ry={3.3} />
    <ellipse cx={70.5} cy={47} rx={4.6} ry={3.3} />
  </g>
)

/** The lantern for the night. */
const LANTERN = (
  <g transform="translate(83 64)">
    <circle r={15} fill="#ffd76a" opacity={0.35} />
    <path d="M-5-8a5 5 0 0 1 10 0" fill="none" stroke="#6b4a2a" strokeWidth={2.4} />
    <rect x={-7} y={-8} width={14} height={3.6} rx={1.8} fill="#6b4a2a" />
    <rect x={-6} y={-4.5} width={12} height={13} rx={3} fill="#ffe27a" />
    <ellipse cy={2.5} rx={2.8} ry={4.3} fill="#ff9d3b" />
    <rect x={-7.5} y={8} width={15} height={3.6} rx={1.8} fill="#6b4a2a" />
  </g>
)

function Animal({ look, lantern }: { look: Look; lantern: boolean }) {
  return (
    <>
      <g className="maze-tail">{look.tail}</g>
      <g className="maze-spread left">
        <g data-foot="0">
          <ellipse cx={38} cy={88} rx={10.5} ry={7} fill={look.paw} />
        </g>
      </g>
      <g className="maze-spread right">
        <g data-foot="1">
          <ellipse cx={62} cy={88} rx={10.5} ry={7} fill={look.paw} />
        </g>
      </g>
      <g className="maze-sit">
        <g data-bone="bob">
          <ellipse cx={50} cy={70} rx={24} ry={20} fill={look.fur} />
          <ellipse cx={50} cy={74} rx={15} ry={14} fill={look.light} />
          <ellipse cx={27} cy={69} rx={6.5} ry={8.5} fill={look.fur} transform="rotate(24 27 69)" />
          <ellipse cx={73} cy={69} rx={6.5} ry={8.5} fill={look.fur} transform="rotate(-24 73 69)" />
          {lantern && LANTERN}
          <g data-bone="head">
            <g data-bone="ears">{look.ears}</g>
            <ellipse cx={50} cy={40} rx={31} ry={27.5} fill={look.fur} />
            {look.marks}
            <g data-bone="face">
              <Cheeks />
              <Eyes size={look.eyes} />
              {look.snout ?? (
                <>
                  <ellipse cx={50} cy={50} rx={12.5} ry={9} fill={look.light} />
                  {(look === LOOKS.kitten || look === LOOKS.mouse) && WHISKERS}
                  <ellipse cx={50} cy={46} rx={4.6} ry={3.3} fill={look.nose ?? '#3d281c'} />
                  <path d="M44.5 51c2 3.2 5 3 5.5 0 .5 3 3.5 3.2 5.5 0" className="maze-mouth" />
                </>
              )}
            </g>
          </g>
        </g>
      </g>
    </>
  )
}

function Penguin({ lantern }: { lantern: boolean }) {
  return (
    <>
      <g className="maze-spread left">
        <g data-foot="0">
          <path d="M28 92c0-7 4-10 10-10s10 3 10 10z" fill="#ff9f2e" />
        </g>
      </g>
      <g className="maze-spread right">
        <g data-foot="1">
          <path d="M52 92c0-7 4-10 10-10s10 3 10 10z" fill="#ff9f2e" />
        </g>
      </g>
      <g className="maze-sit">
        <g data-bone="bob">
          <path d="M29 58c-9 3-14 12-14 20 7 1 13-4 16-11zM71 58c9 3 14 12 14 20-7 1-13-4-16-11z" fill="#2c3b66" />
          <ellipse cx={50} cy={66} rx={26} ry={23} fill="#3a4c80" />
          <ellipse cx={50} cy={71} rx={18} ry={17.5} fill="#fff" />
          {lantern && LANTERN}
          <g data-bone="head">
            <ellipse cx={50} cy={38} rx={29} ry={27} fill="#3a4c80" />
            <g data-bone="ears" />
            <g data-bone="face">
              <path d="M50 30c5-9 24-8 24 9 0 14-12 20-24 20S26 53 26 39c0-17 19-18 24-9z" fill="#fff" />
              <Cheeks />
              <Eyes apart={11.5} />
              <path d="M42 46c3-4 13-4 16 0-2 6-5 8-8 8s-6-2-8-8z" fill="#ff9f2e" />
              <path d="M42.5 47q7.5 3 15 0" fill="none" stroke="#dc7c12" strokeWidth={1.8} />
            </g>
          </g>
        </g>
      </g>
    </>
  )
}

function Bee({ lantern }: { lantern: boolean }) {
  return (
    <g className="maze-sit">
      <g data-bone="bob">
        <g data-bone="wings" fill="#e4f6ff" stroke="#a9d8ef" strokeWidth={1.6} opacity={0.92}>
          <ellipse cx={20} cy={54} rx={19} ry={12.5} transform="rotate(28 20 54)" />
          <ellipse cx={80} cy={54} rx={19} ry={12.5} transform="rotate(-28 80 54)" />
        </g>
        <path d="M50 97l-5-9h10z" fill="#5a3d1e" />
        <ellipse cx={50} cy={71} rx={22} ry={20} fill="#ffcb3b" />
        <path
          d="M29.5 64q20.5 7 41 0M28.5 74q21.5 8 43 0M35 84.500q15 6 30 0"
          stroke="#5a3d1e"
          strokeWidth={5.4}
          fill="none"
        />
        {lantern && LANTERN}
        <g data-bone="head">
          <g data-bone="ears" stroke="#5a3d1e" strokeWidth={3} fill="none" strokeLinecap="round">
            <path d="M39 18C37 9 33 6 28 6M61 18c2-9 6-12 11-12" />
            <circle cx={27} cy={6} r={2.4} fill="#5a3d1e" />
            <circle cx={73} cy={6} r={2.4} fill="#5a3d1e" />
          </g>
          <ellipse cx={50} cy={39} rx={28} ry={25.5} fill="#ffd657" />
          <g data-bone="face">
            <Cheeks />
            <Eyes apart={11.5} size={4.8} />
            <path d="M42 49c3 6.5 13 6.5 16 0" className="maze-mouth" />
          </g>
        </g>
      </g>
    </g>
  )
}

export const WalkerArt = memo(function WalkerArt({ who, lantern = false }: { who: WalkerId; lantern?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={`maze-figure ${who}`} aria-hidden="true">
      <ellipse cx={50} cy={92} rx={25} ry={5.5} className="maze-shade" />
      {who === 'bee' ? (
        <Bee lantern={lantern} />
      ) : who === 'penguin' ? (
        <Penguin lantern={lantern} />
      ) : (
        <Animal look={LOOKS[who]} lantern={lantern} />
      )}
    </svg>
  )
})
