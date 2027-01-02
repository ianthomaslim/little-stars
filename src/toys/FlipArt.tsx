/** The pictures on the buttons of the flip book, and a page of it, small or big. */
import { useEffect, useRef } from 'react'
import type { Move, Page, Scene } from './flip'
import { paintPage } from './flippaint'

/** A page, painted once more only when something on it has changed. `seen` changes when the pictures are there. */
export function Leaf({ scene, page, size, seen }: { scene: Scene; page: Page; size: number; seen: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (canvas.current) paintPage(canvas.current, scene, page)
  }, [scene, page, size, seen])
  return <canvas ref={canvas} width={size} height={size} aria-hidden="true" />
}

export type FlipIconName =
  | 'thin'
  | 'thick'
  | 'rubber'
  | 'hand'
  | 'pictures'
  | 'magic'
  | 'scene'
  | 'books'
  | 'bin'
  | 'pencil'
  | 'snail'
  | 'rabbit'

/** A pen, as thick as its line. */
const Pen = ({ wide, ink }: { wide: number; ink: string }) => (
  <>
    <path d="M6 41q9-9 17-4t19-5" fill="none" stroke={ink} strokeWidth={wide} strokeLinecap="round" />
    <path d="M14 30l4-9L34 5l6 6L24 27Z" fill="#ffc94d" />
    <path d="M30 9l4-4a4 4 0 0 1 6 6l-4 4Z" fill="#ff8b8b" />
    <path d="M14 30l4-9 6 6Z" fill="#ffe7c2" />
    <path d="M14 30l1.500-3.5 2 2Z" fill="#3a3654" />
  </>
)

export function FlipIcon({ name, ink = '#3a3654' }: { name: FlipIconName; ink?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {name === 'thin' && <Pen wide={3} ink={ink} />}
      {name === 'thick' && <Pen wide={9} ink={ink} />}
      {name === 'rubber' && (
        <g transform="rotate(-32 24 24)">
          <rect x={6} y={15} width={36} height={18} rx={5} fill="#ff8fa8" />
          <path d="M20 15h17a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H20Z" fill="#6aa9ec" />
          <rect x={18} y={15} width={4} height={18} fill="#fff" />
        </g>
      )}
      {name === 'hand' && (
        <>
          <path
            d="M19 8a4 4 0 0 1 8 0v13l8.500 2a5 5 0 0 1 4 5v5c0 6-4 10-10 10h-5c-4 0-7-2-9-5l-6-9c-2-3 1.500-6.500 5-4l4.500 3.5Z"
            fill="#ffd9b0"
            stroke="#3a3654"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path
            d="M5 12h7M8.500 8.500L5 12l3.500 3.5M43 12h-7M39.500 8.500L43 12l-3.500 3.5"
            fill="none"
            stroke="#2f9e8a"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {name === 'pictures' && (
        <>
          <rect x={5} y={8} width={38} height={32} rx={6} fill="#fff" stroke="#3a3654" strokeWidth={2.6} />
          <circle cx={17} cy={19} r={5} fill="#ffd02e" />
          <path d="M9 36l11-11 7 7 5-5 7 9Z" fill="#54b96a" />
          <path
            d="M33 13l1.500 3.5 3.500.4-2.500 2.500.7 3.600-3.200-1.800-3.200 1.800.7-3.600-2.500-2.500 3.500-.4Z"
            fill="#ff8b8b"
          />
        </>
      )}
      {name === 'magic' && (
        <>
          <path d="M8 41L29 20" stroke="#3a3654" strokeWidth={5.4} strokeLinecap="round" />
          <path d="M25 24l4-4" stroke="#fff" strokeWidth={5.4} strokeLinecap="round" />
          <path d="M33 4l2.600 7.400 7.400 2.600-7.400 2.600L33 24l-2.600-7.400L23 14l7.400-2.600Z" fill="#ffcf3f" />
          <path
            d="M14 8l1.400 3.600L19 13l-3.600 1.400L14 18l-1.400-3.600L9 13l3.600-1.400ZM40 28l1.300 3.200 3.200 1.300-3.200 1.300L40 37l-1.300-3.200-3.200-1.300 3.200-1.300Z"
            fill="#ffe08a"
          />
        </>
      )}
      {name === 'scene' && (
        <>
          <rect x={4} y={7} width={40} height={34} rx={7} fill="#bfe6fb" />
          <circle cx={34} cy={17} r={5} fill="#ffd84d" />
          <path d="M4 30q10-9 20-3t20-4v11a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7Z" fill="#7fca85" />
          <path d="M14 28v-7" stroke="#a97a52" strokeWidth={3} />
          <circle cx={14} cy={18} r={6} fill="#4fa964" />
        </>
      )}
      {name === 'books' && (
        <>
          <rect x={6} y={9} width={11} height={27} rx={2.5} fill="#ef6f6c" />
          <rect x={18.5} y={6} width={11} height={30} rx={2.5} fill="#4f9be8" />
          <path d="M31 11l9-2.500 6 24.500-9 2.500Z" fill="#ffcb47" />
          <rect x={3} y={36} width={42} height={5} rx={2.5} fill="#b9834a" />
        </>
      )}
      {name === 'bin' && (
        <>
          <path d="M10 15h28l-2.500 25a4 4 0 0 1-4 3.600h-15a4 4 0 0 1-4-3.600Z" fill="#9aa5b8" />
          <path d="M19 21l1 16M29 21l-1 16M24 21v16" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
          <rect x={7} y={10} width={34} height={6} rx={3} fill="#76839a" />
          <rect x={18} y={5} width={12} height={6} rx={3} fill="#76839a" />
        </>
      )}
      {name === 'pencil' && (
        <>
          <path d="M8 40l3-11L32 8l8 8-21 21Z" fill="#ffc94d" />
          <path d="M27 13l5-5a5.600 5.600 0 0 1 8 8l-5 5Z" fill="#ff8b8b" />
          <path d="M8 40l3-11 8 8Z" fill="#ffe7c2" />
          <path d="M8 40l1.400-5 3.600 3.600Z" fill="#3a3654" />
        </>
      )}
      {name === 'snail' && (
        <>
          <path d="M4 38q0-4 5-4h22q7 0 7-8v-6h5v8q0 12-12 12H6q-2 0-2-2Z" fill="#e8b878" />
          <circle cx={20} cy={24} r={13} fill="#c9793f" />
          <path
            d="M20 24a4 4 0 1 1 4 4 8.500 8.500 0 1 1 5-8"
            fill="none"
            stroke="#ffe2bd"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path d="M38.500 20l-2-7M42 20l2.500-7" stroke="#e8b878" strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={40.5} cy={22} r={1.5} fill="#3a3654" />
        </>
      )}
      {name === 'rabbit' && (
        <>
          <path d="M28 18Q18 2 23 2t10 14q0-14 4-13t0 16Z" fill="#c9c4dc" />
          <ellipse cx={19} cy={32} rx={14} ry={10} fill="#c9c4dc" />
          <circle cx={34} cy={23} r={8.5} fill="#c9c4dc" />
          <circle cx={6} cy={28} r={4} fill="#fff" />
          <path d="M8 42h12M24 41h10" stroke="#aaa4c4" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={36.5} cy={21.5} r={1.7} fill="#3a3654" />
          <circle cx={42} cy={25} r={1.7} fill="#ff8fa8" />
        </>
      )}
    </svg>
  )
}

/** What a move looks like, done by a star. */
export const MoveIcon = ({ move }: { move: Move }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    {move === 'hop' && (
      <path
        d="M12 52q8-34 20-34t20 34"
        fill="none"
        stroke="#b9b2d6"
        strokeWidth={3}
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
    )}
    {move === 'fly' && <path d="M4 40H30M2 30H22M8 50H26" stroke="#b9b2d6" strokeWidth={3.4} strokeLinecap="round" />}
    {move === 'turn' && (
      <path
        d="M32 7a25 25 0 1 1-22 13M10 9v12h12"
        fill="none"
        stroke="#b9b2d6"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    {move === 'grow' && <path d="M10 57H54" stroke="#8fcf8a" strokeWidth={4} strokeLinecap="round" />}
    {move === 'dance' && (
      <path d="M8 20q-5 9 0 18M56 20q5 9 0 18" fill="none" stroke="#b9b2d6" strokeWidth={3.4} strokeLinecap="round" />
    )}
    <g className={`flip-does is-${move}`}>
      <path
        d="M32 17l4.900 9.900 10.900 1.600-7.900 7.700 1.900 10.800-9.800-5.100-9.800 5.100 1.900-10.800-7.900-7.700 10.900-1.600Z"
        fill="#ffcb3d"
        stroke="#e9a91c"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={28.5} cy={31} r={1.8} fill="#3a3654" />
      <circle cx={35.5} cy={31} r={1.8} fill="#3a3654" />
      <path d="M29 35.500q3 2.600 6 0" fill="none" stroke="#3a3654" strokeWidth={1.7} strokeLinecap="round" />
    </g>
  </svg>
)
