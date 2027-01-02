/** Everything that can lie on the beach, and what can be made of it. Each in a square of 64, and drawn to be told apart. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { MadeId, NatureId, RubbishId, ThingId } from '../../data/rubbish'

const INK = '#4a4f6a'
const RUBBISH_ART: Record<RubbishId, ReactNode> = {
  newspaper: (
    <g transform="rotate(-7 32 32)">
      <path d="M8 12H50V50A4 4 0 0 0 58 50V20H50" fill="#dcdcd4" stroke="#9a9a92" strokeWidth={1.6} />
      <path d="M8 12H50V50A4 4 0 0 0 54 54H12A4 4 0 0 1 8 50Z" fill="#f5f5ee" stroke="#9a9a92" strokeWidth={1.6} />
      <path d="M13 18H45" stroke={INK} strokeWidth={4.4} />
      <path d="M31 27H45M31 32H45M31 37H45M13 43H45M13 48H45" stroke="#a5a8b5" strokeWidth={1.9} />
      <path d="M13 25.5H27V38.5H13Z" fill="#a9c8e8" />
      <path d="M13 38.5L19 30L23 35L25 33L27 38.5Z" fill="#6f9fca" />
    </g>
  ),
  carton: (
    <>
      <path d="M8 24L32 33V58L8 48Z" fill="#c98f52" />
      <path d="M56 24L32 33V58L56 48Z" fill="#dba868" />
      <path d="M8 24L32 15L56 24L32 33Z" fill="#a8713a" />
      <path
        d="M8 24L2 14L27 6L32 15ZM56 24L62 15L38 6L32 15Z"
        fill="#e6b979"
        stroke="#b98345"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path
        d="M8 24L32 33L26 42L3 32ZM56 24L32 33L38 42L61 32Z"
        fill="#edc68b"
        stroke="#b98345"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </>
  ),
  letter: (
    <g transform="rotate(6 32 32)">
      <path d="M6 16H58V50H6Z" fill="#fdf6e3" stroke="#b9a77c" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M6 50L26 32M58 50L38 32" stroke="#d5c59b" strokeWidth={1.8} />
      <path d="M6 16L32 37L58 16" fill="#fffdf6" stroke="#b9a77c" strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={32} cy={35} r={5} fill="#d8504d" />
    </g>
  ),
  tube: (
    <g transform="rotate(-24 32 32)">
      <path d="M13 16H51C58 16 58 48 51 48H13Z" fill="#cf9c62" stroke="#a97540" strokeWidth={1.4} />
      <path d="M22 16.5L30 47.5M34 16.5L42 47.5M46 16.5L53 43" stroke="#b9854b" strokeWidth={1.8} />
      <ellipse cx={13} cy={32} rx={7} ry={16} fill="#e4bb86" stroke="#a97540" strokeWidth={1.4} />
      <ellipse cx={13} cy={32} rx={4.2} ry={11} fill="#87592b" />
    </g>
  ),
  bottle: (
    <g transform="rotate(14 32 32)">
      <path d="M26 5H38V12H26Z" fill="#2f7fd6" />
      <path
        d="M27 12H37V17C42 20 44 24 44 29V54Q44 59 39 59H25Q20 59 20 54V29C20 24 22 20 27 17Z"
        fill="#c9ecfb"
        stroke="#79b7d6"
        strokeWidth={1.8}
      />
      <path d="M20 33H44V46H20Z" fill="#4fa6e0" />
      <path d="M24 42Q28 36 32 40T40 38" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M25 25Q26 21 29 20" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d="M22 51H42M22 55H42" stroke="#9fd3ea" strokeWidth={1.4} />
    </g>
  ),
  bag: (
    <>
      <path
        d="M17 24V12Q17 6 22 6T27 12V22H37V12Q37 6 42 6T47 12V24L54 52Q55 58 49 58H15Q9 58 10 52Z"
        fill="#f3f7fb"
        stroke="#a9b9cc"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path d="M21 24V13Q21 10 22 10T23 13V24ZM41 24V13Q41 10 42 10T43 13V24Z" fill="#c8d6e4" />
      <path d="M20 29L16 53M32 30V54M44 29L48 53" stroke="#d2deea" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M32 50C24 44 23 39 27 37C30 36 32 39 32 40C32 39 34 36 37 37C41 39 40 44 32 50Z" fill="#ee5d6c" />
    </>
  ),
  brush: (
    <g transform="rotate(38 32 32)">
      <rect x={28} y={4} width={8} height={56} rx={4} fill="#37b6a4" />
      <rect x={28} y={34} width={8} height={26} rx={4} fill="#279383" />
      <path d="M36 6H46V24H36Z" fill="#fff" stroke="#b9c6d6" strokeWidth={1.2} />
      <path d="M36 9.6H46M36 13.2H46M36 16.8H46M36 20.4H46" stroke="#7cc6f0" strokeWidth={1.6} />
    </g>
  ),
  straw: (
    <g transform="rotate(8 32 32)">
      <path
        d="M33 22L40 2L50 3"
        fill="none"
        stroke="#e64b58"
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M15 22H49L44 56Q43.6 60 40 60H24Q20.4 60 20 56Z" fill="#ffe3a6" stroke="#d1a548" strokeWidth={1.8} />
      <path d="M17.3 36H46.7L45 47H19Z" fill="#ff9d4d" />
      <rect x={12} y={17} width={40} height={6.5} rx={3.2} fill="#fff" stroke="#d1a548" strokeWidth={1.6} />
    </g>
  ),
  jar: (
    <>
      <path
        d="M17 15H47V22C51 24 52 27 52 31V53Q52 60 45 60H19Q12 60 12 53V31C12 27 13 24 17 22Z"
        fill="#dff3f4"
        stroke="#8fbcc4"
        strokeWidth={2}
      />
      <rect x={15} y={6} width={34} height={11} rx={3} fill="#d8504d" />
      <path d="M15 11.5H49" stroke="#b53b39" strokeWidth={1.5} strokeDasharray="2.4 2.4" />
      <rect x={18} y={31} width={28} height={18} rx={2.5} fill="#fffaf0" stroke="#d8cdb0" />
      <path d="M32 46C26 44 25 38 28 36.5H36C39 38 38 44 32 46Z" fill="#e2414f" />
      <path d="M28 36.5L32 34L36 36.5L32 38.5Z" fill="#4fa64b" />
      <path d="M17 29Q17 26 20 25" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
    </>
  ),
  flask: (
    <g transform="rotate(-16 32 32)">
      <path
        d="M28 4H36V20C36 25 43 27 43 35V55Q43 60 38 60H26Q21 60 21 55V35C21 27 28 25 28 20Z"
        fill="#4fae6c"
        stroke="#2c7c49"
        strokeWidth={1.8}
      />
      <rect x={27} y={3} width={10} height={5} rx={1.5} fill="#3a9157" />
      <path
        d="M26 36Q26 32 29 30V54"
        stroke="#b9efc9"
        strokeWidth={2.8}
        strokeLinecap="round"
        fill="none"
        opacity={0.9}
      />
      <path d="M33 40H43V52H33Z" fill="#f6f1dc" />
    </g>
  ),
  tumbler: (
    <>
      <path d="M13 8H51L46 54Q45.5 59 40 59H24Q18.5 59 18 54Z" fill="#e4f5fb" stroke="#8fb9cc" strokeWidth={2.2} />
      <ellipse cx={32} cy={8.5} rx={19} ry={3.8} fill="#f7fdff" stroke="#8fb9cc" strokeWidth={2} />
      <path d="M17.5 48H46.5L46 54Q45.5 59 40 59H24Q18.5 59 18 54Z" fill="#b9dcea" />
      <path d="M21 17L24 43M29 17V30" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  marble: (
    <>
      <ellipse cx={34} cy={53} rx={18} ry={4} fill="#000" opacity={0.12} />
      <circle cx={32} cy={33} r={20} fill="#bfeaf3" stroke="#6fb0c4" strokeWidth={2} />
      <path d="M17 40C24 24 32 46 47 25C48 36 42 46 33 48C26 49 20 46 17 40Z" fill="#4b6fd8" />
      <path d="M20 43C28 32 34 48 46 33C44 43 38 48 32 48.5C27 49 23 47 20 43Z" fill="#f2b32c" />
      <path d="M20 27Q23 19 31 17" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
    </>
  ),
  tin: (
    <>
      <path d="M14 18V52C14 60 50 60 50 52V18Z" fill="#b6bdcc" />
      <path d="M14 24V46C14 54 50 54 50 46V24C50 31 14 31 14 24Z" fill="#e35a4a" />
      <path d="M24 43C22 38 26 33 31 36S42 36 41 42S27 48 24 43Z" fill="#f8d98a" />
      <ellipse cx={32} cy={18} rx={18} ry={6.5} fill="#6e7689" stroke="#d6dae4" strokeWidth={2.4} />
      <path
        d="M17 14C14 2 42 -3 50 8C52 12 50 15 48 16.5C40 9 26 8 17 14Z"
        fill="#d6dae4"
        stroke="#9aa1b3"
        strokeWidth={1.5}
      />
    </>
  ),
  can: (
    <g transform="rotate(-12 32 32)">
      <path d="M19 11L16 16V52L20 58H44L48 52V16L45 11Z" fill="#d3d8e2" stroke="#8f97aa" strokeWidth={1.5} />
      <path d="M16 18H48V50H16Z" fill="#7a4fc4" />
      <path d="M16 40C26 32 36 48 48 36V50H16Z" fill="#f2b32c" />
      <ellipse cx={32} cy={11.5} rx={13} ry={3.4} fill="#eef1f6" stroke="#8f97aa" strokeWidth={1.4} />
      <ellipse cx={32} cy={11.5} rx={4} ry={1.5} fill="#5d6579" />
      <circle cx={25} cy={27} r={3.5} fill="#fff" opacity={0.85} />
      <circle cx={34} cy={31} r={2.3} fill="#fff" opacity={0.85} />
    </g>
  ),
  key: (
    <g transform="rotate(-38 32 32)" fill="none" stroke="#8d95ab" strokeLinecap="round" strokeLinejoin="round">
      <circle cx={15} cy={32} r={10} strokeWidth={6} />
      <path d="M26 32H58M46 33V42M55 33V44" strokeWidth={6} />
      <path d="M8 27Q11 23 16 23.5M28 30.5H54" stroke="#dfe3ec" strokeWidth={1.8} />
    </g>
  ),
  spoon: (
    <g transform="rotate(42 32 32)">
      <path d="M29.5 26H34.5L36 57Q36 61 32 61T28 57Z" fill="#a7aec0" />
      <ellipse cx={32} cy={16} rx={10.5} ry={14} fill="#c5cbd8" stroke="#8d95ab" strokeWidth={1.6} />
      <ellipse cx={32} cy={17.5} rx={6.8} ry={10} fill="#a7aec0" />
      <path d="M27 11Q28 7 32 6" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </g>
  ),
  banana: (
    <>
      <path
        d="M31 14C22 20 9 30 5 50C17 52 27 42 31 32C31 46 34 54 42 59C50 50 46 36 40 28C46 36 53 42 60 42C60 28 48 16 38 13Z"
        fill="#ffd84a"
        stroke="#c79a1d"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path
        d="M31 32C32 26 32 21 33 17M40 28C38 23 37 20 36 16"
        stroke="#c79a1d"
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M31 14L32 5Q35 3 38 5L38 13Q35 17 31 14Z" fill="#a8801a" />
      <path
        d="M12 41C15 35 19 31 23 28M50 29C53 32 55 34 57 37"
        stroke="#fff3b0"
        strokeWidth={2.6}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  core: (
    <>
      <path
        d="M14 16C20 10 27 13 32 15C37 13 44 10 50 16C44 22 39 27 39 33S44 47 49 52C43 58 37 56 32 54C27 56 21 58 15 52C20 47 25 40 25 33S20 22 14 16Z"
        fill="#fff3cf"
        stroke="#d8bd7a"
        strokeWidth={1.5}
      />
      <path
        d="M14 16C20 10 27 13 32 15C37 13 44 10 50 16C47 19 44 21.5 42.5 24C36 19 28 19 21.5 24C20 21.5 17 19 14 16ZM15 52C18 49 20.5 46.5 22 44C28 48.5 36 48.5 42 44C43.5 46.5 46 49 49 52C43 58 37 56 32 54C27 56 21 58 15 52Z"
        fill="#e5484d"
      />
      <path d="M32 15Q32 8 37 4" stroke="#8a5a30" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M30 29Q27.5 33 30 36Q32 33 30 29ZM35 31Q32.8 35 35 38.5Q37 35 35 31Z" fill="#7a4a24" />
    </>
  ),
  bones: (
    <g transform="rotate(-14 32 32)" stroke="#a9a08a" strokeLinejoin="round" strokeLinecap="round">
      <path d="M17 32H50" stroke="#e8e0cb" strokeWidth={4.5} />
      <path d="M26 21V43M33 19V45M40 23V41" stroke="#e8e0cb" strokeWidth={4} fill="none" />
      <path d="M48 32L60 20V44Z" fill="#f3ecd9" strokeWidth={1.5} />
      <path d="M20 20C9 20 3 27 2 33C4 40 11 45 20 44C22 37 22 27 20 20Z" fill="#f3ecd9" strokeWidth={1.5} />
      <path d="M9 27L13 31M13 27L9 31" stroke="#6d6654" strokeWidth={2} />
    </g>
  ),
  rind: (
    <>
      <path d="M4 24A28 28 0 0 0 60 24L52 27Q48 20 43 27Q38 33 33 26Q28 20 22 27Q17 33 12 26Z" fill="#f4646b" />
      <path d="M4 24A28 28 0 0 0 60 24L54.5 26A23 23 0 0 1 9.5 26Z" fill="#d9f2c4" />
      <path d="M4 24A28 28 0 0 0 60 24L57 25A25.5 25.5 0 0 1 7 25Z" fill="#3c9a50" />
      <path
        d="M22 35Q23 38 21 39Q20 37 22 35ZM33 36Q34 39 32 40Q31 38 33 36ZM43 35Q44 38 42 39Q41 37 43 35Z"
        fill="#3a2a2c"
      />
    </>
  ),
}

const DRAWN: Partial<Record<NatureId, ReactNode>> = {
  starfish: (
    <>
      <path
        d="M32 5C37 5 38 20 41 23S59 23 60 28S46 37 45 41S51 57 47 60S35 50 32 50S21 63 17 60S20 45 19 41S3 33 4 28S20 26 23 23S27 5 32 5Z"
        fill="#ff8a5c"
        stroke="#d9653a"
        strokeWidth={1.8}
      />
      <path
        d="M32 13V21M53 29L45 31M44 53L40 46M20 53L24 46M11 29L19 31"
        stroke="#ffc2a3"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="0.1 4.6"
      />
      <circle cx={27} cy={31} r={2.6} fill="#3a2a3c" />
      <circle cx={37} cy={31} r={2.6} fill="#3a2a3c" />
      <path d="M28 37Q32 41 36 37" stroke="#3a2a3c" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  seaweed: (
    <g fill="none" strokeLinecap="round">
      <path d="M32 60C26 50 38 44 32 34S36 16 31 5" stroke="#2f8f5b" strokeWidth={6} />
      <path d="M22 60C14 52 24 44 16 36S18 24 12 17" stroke="#3aa76d" strokeWidth={5} />
      <path d="M42 60C50 52 40 44 49 37S46 24 53 18" stroke="#3aa76d" strokeWidth={5} />
      <path d="M32 50L24 46M33 40L41 36M33 26L26 22M19 46L12 45M46 47L54 46" stroke="#2f8f5b" strokeWidth={4} />
    </g>
  ),
  stick: (
    <g transform="rotate(-20 32 32)">
      <path
        d="M3 30C14 26 24 33 34 30L44 17L49 20L42 30C50 31 56 28 61 31C62 35 60 37 57 37C44 40 24 40 7 38C2 37 1 32 3 30Z"
        fill="#b08a63"
        stroke="#86643f"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path
        d="M10 34C20 31 27 36 36 34M44 34.5H54"
        stroke="#86643f"
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
}
const AS_EMOJI: Partial<Record<NatureId, EmojiId>> = {
  shell: 'shell',
  crab: 'crab',
  coconut: 'coconut',
  feather: 'feather',
  stone: 'rock',
}

const MADE_ART: Record<MadeId, ReactNode> = {
  lantern: (
    <>
      <path d="M14 20C10 4 54 4 50 20" fill="none" stroke="#8d95ab" strokeWidth={2.6} />
      <circle cx={32} cy={40} r={27} fill="#ffe27a" opacity={0.35} />
      <path
        d="M17 19H47V25C51 27 52 30 52 34V53Q52 60 45 60H19Q12 60 12 53V34C12 30 13 27 17 25Z"
        fill="#fff6cf"
        stroke="#8fbcc4"
        strokeWidth={2}
      />
      <path d="M26 43H38V58H26Z" fill="#fffdf6" stroke="#dccf9e" />
      <path d="M32 25C38 32 38 41 32 41S26 32 32 25Z" fill="#ff9a3c" />
      <path d="M32 32C35 36 34.5 40 32 40S29 36 32 32Z" fill="#ffe27a" />
      <path d="M17 52L19.5 47L22 52L19.5 54ZM44 37L46 33L48 37L46 39Z" fill="#e56aa6" />
      <path d="M17 32Q17 29 20 28" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
    </>
  ),
  car: (
    <>
      <path d="M4 30H60L56 50H8Z" fill="#dba868" stroke="#a8713a" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M22 30L26 18H42L46 30" fill="none" stroke="#a8713a" strokeWidth={4} strokeLinejoin="round" />
      <path
        d="M6 30L2 23L16 22L22 30ZM58 30L62 23L48 22L42 30Z"
        fill="#edc68b"
        stroke="#a8713a"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <path d="M6.5 41H57.5" stroke="#e5484d" strokeWidth={4} />
      <circle cx={32} cy={40} r={6.5} fill="#fff" />
      <path d="M31 37L33 36V44" stroke="#4a4f6a" strokeWidth={2} fill="none" />
      <g fill="#4a4f6a">
        <circle cx={17} cy={51} r={8.5} />
        <circle cx={47} cy={51} r={8.5} />
      </g>
      <circle cx={17} cy={51} r={3.4} fill="#ffcf3f" />
      <circle cx={47} cy={51} r={3.4} fill="#ffcf3f" />
    </>
  ),
  planter: (
    <>
      <path d="M32 34V14" stroke="#3aa76d" strokeWidth={3.4} />
      <path d="M32 27C24 27 20 22 20 18C27 18 31 21 32 27ZM32 30C40 30 44 25 44 21C37 21 33 24 32 30Z" fill="#4fbf7a" />
      {[0, 72, 144, 216, 288].map((turn) => (
        <circle key={turn} cx={32} cy={5.5} r={4.6} fill="#ff7fb0" transform={`rotate(${turn} 32 11)`} />
      ))}
      <circle cx={32} cy={11} r={3.8} fill="#ffcf3f" />
      <path d="M18 35H46V54Q46 60 40 60H24Q18 60 18 54Z" fill="#c9ecfb" stroke="#79b7d6" strokeWidth={1.8} />
      <path d="M19 37H45V46H19Z" fill="#8a5a36" />
      <path d="M19 46H45V53Q45 54 44 54H20Q19 54 19 53Z" fill="#4fa6e0" />
      <path d="M23 51Q27 47 31 50T41 49" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  drum: (
    <>
      <path d="M12 26V50C12 60 52 60 52 50V26Z" fill="#b6bdcc" />
      <path d="M12 31V46C12 56 52 56 52 46V31C52 40 12 40 12 31Z" fill="#e35a4a" />
      <ellipse cx={32} cy={26} rx={20} ry={7.5} fill="#fff6e0" stroke="#c9a46a" strokeWidth={2} />
      <path
        d="M14 33L22 51L32 37.5L42 51L50 33"
        fill="none"
        stroke="#fff6e0"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path d="M10 6L28 23M55 5L38 23" stroke="#a8713a" strokeWidth={3.6} strokeLinecap="round" />
      <circle cx={28.5} cy={23} r={3.8} fill="#ffcf3f" />
      <circle cx={37.5} cy={23} r={3.8} fill="#ffcf3f" />
    </>
  ),
  boat: (
    <>
      <path d="M2 52Q10 46 18 52T34 52T50 52T62 52V60H2Z" fill="#5fb7e6" />
      <path d="M32 8L50 38H14Z" fill="#f5f5ee" stroke="#9a9a92" strokeWidth={1.6} strokeLinejoin="round" />
      <path
        d="M4 32L20 38H44L60 32L50 53H14Z"
        fill="#fbfbf5"
        stroke="#9a9a92"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path d="M32 14V36M27 24H30M25 28H30M23 32H30M34 24H37M34 28H39M34 32H41" stroke="#a5a8b5" strokeWidth={1.7} />
      <path d="M13 42H51M15 47H49" stroke="#a5a8b5" strokeWidth={1.7} strokeDasharray="7 2" />
      <path d="M21 37.5H43" stroke="#4a4f6a" strokeWidth={2.6} />
    </>
  ),
  binoculars: (
    <>
      <path d="M10 48C2 30 20 6 32 6S62 30 54 48" fill="none" stroke="#e5484d" strokeWidth={2.2} />
      {[8, 34].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M1 24V52C1 58 21 58 21 52V24Z" fill="#cf9c62" />
          <path d="M1 34C1 40 21 40 21 34V40C21 46 1 46 1 40Z" fill={x === 8 ? '#3f86d8' : '#3aa76d'} />
          <ellipse cx={11} cy={24} rx={10} ry={4.5} fill="#87592b" stroke="#e4bb86" strokeWidth={2.4} />
        </g>
      ))}
      <path d="M28 36H35V43H28Z" fill="#ffcf3f" />
    </>
  ),
}

/** A thing on the beach. */
export function Thing({ id }: { id: ThingId | MadeId }) {
  const emoji = AS_EMOJI[id as NatureId]
  if (emoji) return <img src={emojiUrl(emoji)} alt="" draggable={false} className="bins-art" />
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="bins-art">
      {RUBBISH_ART[id as RubbishId] ?? DRAWN[id as NatureId] ?? MADE_ART[id as MadeId]}
    </svg>
  )
}
