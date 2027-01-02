/** What is in front of the camera: a place, or the paper of the studio, and one or two friends. */
import { memo } from 'react'
import { SPOTS, type Spot } from '../../data/photos'
import type { Made, Wear } from '../../games/photos'
import { Dressed } from '../../toys/DressArt'
import { frameOf, type Mood } from '../../toys/dressfit'
import { Falling, PlaceArt } from '../../toys/DressPlaces'
import { lookOf, wornOf } from './looks'

const PAPERS = [
  ['#ffd3dc', '#f7b4c3'],
  ['#cfe6ff', '#aacfF2'],
  ['#d8f0cf', '#b5dba8'],
  ['#ffe7b0', '#f5cf80'],
  ['#e2d6fb', '#c6b4ee'],
] as const

/** A wall, a big roll of coloured paper that runs out over the floor, and a lamp on each side. */
function Studio({ paper }: { paper: number }) {
  const [light, deep] = PAPERS[paper % PAPERS.length]
  return (
    <>
      <rect width={600} height={600} fill="#f4efe6" />
      <rect y={470} width={600} height={130} fill="#d9b98e" />
      <path d="M0 512H600M0 556H600" stroke="#c9a473" strokeWidth={3} />
      <path d="M92 40H508V452Q508 520 566 600H34Q92 520 92 452Z" fill={light} />
      <path d="M92 452Q92 520 34 600H566Q508 520 508 452Q300 486 92 452Z" fill={deep} opacity={0.55} />
      <rect x={76} y={22} width={448} height={26} rx={13} fill="#a9825a" />
      <rect x={76} y={22} width={448} height={9} rx={4.5} fill="#c9a27a" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(600 0) scale(-1 1)' : undefined}>
          <path d="M44 210V560M44 540L14 588M44 540L74 588" stroke="#5d5878" strokeWidth={7} strokeLinecap="round" />
          <path d="M8 130L84 158L64 232L-4 206Z" fill="#4c4668" />
          <path d="M84 158L64 232L82 236L102 162Z" fill="#fff6c9" />
        </g>
      ))}
    </>
  )
}

/** From up here the houses in the valley are very small. */
function Hill() {
  return (
    <>
      <rect width={600} height={600} fill="#a9dcfb" />
      <rect y={250} width={600} height={220} fill="#d9f1fd" />
      <circle cx={486} cy={104} r={70} fill="#fff3b8" opacity={0.5} />
      <circle cx={486} cy={104} r={44} fill="#ffd94f" />
      <g fill="#fff">
        <path d="M70 150Q70 122 100 122Q112 96 142 104Q168 92 182 118Q212 118 212 150Z" />
        <path d="M330 232Q330 210 354 210Q364 190 388 198Q410 188 420 208Q446 210 446 232Z" opacity={0.85} />
      </g>
      <path d="M0 430Q90 372 190 416T380 410T600 392V600H0Z" fill="#a7d993" />
      <path d="M0 470Q120 430 260 462T600 440V600H0Z" fill="#8fcf80" />
      {[
        [40, 446, '#e96a5f'],
        [84, 440, '#f3b04a'],
        [520, 428, '#5d9fe0'],
        [562, 434, '#e96a5f'],
      ].map(([x, y, roof]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x={-9} y={-10} width={18} height={14} fill="#fff8ea" />
          <path d="M-12 -9L0 -21L12 -9Z" fill={String(roof)} />
          <rect x={-3} y={-4} width={6} height={8} fill="#9a7350" />
        </g>
      ))}
      <path d="M-60 640Q60 560 170 440Q300 312 430 440Q540 560 660 640Z" fill="#62b65a" />
      <path d="M170 440Q300 312 430 440Q300 372 170 440Z" fill="#7cca6f" />
      <path
        d="M330 640Q236 580 318 530Q376 492 306 440Q282 420 300 384"
        fill="none"
        stroke="#e8cf9a"
        strokeWidth={20}
        strokeLinecap="round"
      />
      <g stroke="#3f8f42" strokeWidth={5} strokeLinecap="round">
        <path d="M150 548L146 534M158 550L160 534M452 556L448 542M460 558L463 542M212 486L209 474M220 487L222 474" />
      </g>
      <g transform="translate(404 408)">
        <rect x={-6} y={-8} width={12} height={40} fill="#9a6b42" />
        <circle cx={0} cy={-34} r={34} fill="#3f9a4b" />
        <circle cx={-12} cy={-44} r={13} fill="#5cb662" />
      </g>
    </>
  )
}

export const SpotArt = memo(function SpotArt({ spot }: { spot: Spot }) {
  const { place, weather } = SPOTS[spot]
  return (
    <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMax slice" className="photos-place" aria-hidden="true">
      {place ? <PlaceArt place={place} weather={weather} /> : <Hill />}
      <Falling weather={weather} />
    </svg>
  )
})

type Props = {
  made: Made
  /** Everything that somebody could put on: room is kept for it, so that nobody gets smaller under a hat. */
  room?: readonly (readonly Wear[])[]
  mood: Mood
  cheers?: boolean
  paper: number
}

export const Shot = memo(function Shot({ made, room, mood, cheers, paper }: Props) {
  const { who, wears, spot } = made
  return (
    <>
      {spot ? (
        <SpotArt key={spot} spot={spot} />
      ) : (
        <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMax slice" className="photos-place" aria-hidden="true">
          <Studio paper={paper} />
        </svg>
      )}
      <div className={`photos-people of-${who.length}`}>
        {who.map((one, i) => {
          if (!one) return <span key={i} className="photos-nobody" aria-hidden="true" />
          const { x, y, width, height } = frameOf(one, [...(room?.[i] ?? []), ...wears[i]].map(wornOf))
          return (
            <svg
              key={one}
              viewBox={`${x} ${y} ${width} ${height}`}
              preserveAspectRatio="xMidYMax meet"
              className="photos-friend"
              aria-hidden="true"
            >
              <Dressed who={one} {...lookOf(one, wears[i])} mood={mood} cheers={cheers} />
            </svg>
          )
        })}
      </div>
    </>
  )
})
