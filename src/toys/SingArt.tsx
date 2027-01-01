/** What is on the stage while a song is sung: the place, those who sing, and what the song tells about. */
import type { CSSProperties, ReactNode } from 'react'
import { Backdrop } from '../books/Backdrop'
import { Figure } from '../books/Figure'
import type { Outfit, Pose, Who } from '../books/people'
import type { BackdropId } from '../books/places'
import { PropArt } from '../books/PropArt'
import { PROPS, type PropId } from '../books/props'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { Song, SongId, Standing } from './songs'

/** `beat`: counts the beats, for whoever moves in time. `syllable`: what is sung just now. */
export type Scene = Standing & { beat: number; syllable: string; clap: boolean; on: boolean }

/** Somebody or something on the stage of 400 by 300. It stands at x, with its feet at y. */
function At({
  x,
  y,
  tall,
  wide = tall,
  className = '',
  style,
  children,
}: {
  x: number
  y: number
  tall: number
  wide?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <span
      className={`song-at ${className}`}
      style={{
        left: `${((x - wide / 2) / 400) * 100}%`,
        top: `${((y - tall) / 300) * 100}%`,
        width: `${(wide / 400) * 100}%`,
        height: `${(tall / 300) * 100}%`,
        ...style,
      }}
    >
      {children}
    </span>
  )
}
type Spot = { x: number; y: number; tall: number; flip?: boolean; className?: string; style?: CSSProperties }

const Thing = ({ id, flip, ...spot }: Spot & { id: EmojiId }) => (
  <At {...spot}>
    <img className={flip ? 'turned' : ''} src={emojiUrl(id)} alt="" draggable={false} />
  </At>
)
function Prop({ id, flip, ...spot }: Spot & { id: PropId }) {
  const [, , width, height] = PROPS[id].split(' ').map(Number)
  return (
    <At {...spot} wide={(spot.tall * width) / height}>
      <i className={flip ? 'turned' : ''}>
        <PropArt id={id} />
      </i>
    </At>
  )
}
/** Somebody who sings along, and takes another stance on every beat. */
function Singer({
  who,
  poses,
  scene,
  wears,
  late = 0,
  flip,
  ...spot
}: Spot & { who: Who; poses: readonly Pose[]; scene: Scene; wears?: Outfit; late?: number }) {
  const pose = scene.on ? poses[(((scene.beat + late) % poses.length) + poses.length) % poses.length] : 'stand'
  return (
    <At {...spot} wide={(spot.tall * 100) / 150} className={`song-singer ${spot.className ?? ''}`}>
      <i key={scene.on ? scene.beat : 'still'} className={`${scene.on ? 'bobs' : ''}`}>
        <i className={flip ? 'turned' : ''}>
          <Figure who={who} pose={pose} wears={wears} />
        </i>
      </i>
    </At>
  )
}

// ------------------------------------------------------------- drawn for a song

const BUS_RIDERS: readonly EmojiId[] = ['bear', 'rabbit', 'panda']
function Bus({ scene: { mood, on } }: { scene: Scene }) {
  return (
    <At x={200} y={278} tall={170} wide={290} className={`song-bus ${on ? 'drives' : ''} is-${mood ?? 'wheels'}`}>
      <svg viewBox="0 0 290 170" aria-hidden="true">
        <ellipse cx={145} cy={163} rx={132} ry={7} fill="#2b2a4c" opacity={0.18} />
        <g className="song-body">
          <path d="M14 34Q14 12 36 12H238Q262 12 268 36L277 82V134Q277 142 269 142H22Q14 142 14 134Z" fill="#f0555b" />
          <path d="M14 104H277V134Q277 142 269 142H22Q14 142 14 134Z" fill="#cf3b45" />
          <rect x={14} y={98} width={263} height={7} fill="#ffe066" />
          {BUS_RIDERS.map((who, i) => (
            <g key={who}>
              <rect x={28 + i * 52} y={28} width={44} height={56} rx={8} fill="#d8f0ff" />
              <g className="song-rider" style={{ animationDelay: `${i % 2 ? -0.38 : 0}s` }}>
                <image href={emojiUrl(who)} x={29 + i * 52} y={42} width={42} height={42} />
              </g>
            </g>
          ))}
          <g className="song-baby">
            <image href={emojiUrl('baby')} x={108} y={56} width={27} height={27} />
          </g>
          <path d="M187 30H232Q246 30 250 44L259 84H187Z" fill="#d8f0ff" />
          <image href={emojiUrl('cat')} x={196} y={42} width={42} height={42} />
          <g className="song-wiper">
            <path d="M226 86L248 46" stroke="#3a3854" strokeWidth={5} strokeLinecap="round" />
          </g>
          <circle cx={268} cy={114} r={8} fill="#fff3b8" />
          <rect x={258} y={128} width={24} height={9} rx={4} fill="#8b89a6" />
        </g>
        {[68, 218].map((x) => (
          <g key={x} className="song-wheel" style={{ transformOrigin: `${x}px 142px` }}>
            <circle cx={x} cy={142} r={23} fill="#3a3854" />
            <circle cx={x} cy={142} r={12} fill="#d5d3e2" />
            <path
              d={`M${x - 12} 142H${x + 12}M${x} 130V154`}
              stroke="#8b89a6"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          </g>
        ))}
        <g className="song-horn" fill="none" stroke="#ffb02e" strokeWidth={5} strokeLinecap="round">
          <path d="M281 92Q288 100 281 108" />
          <path d="M281 82Q297 100 281 118" opacity={0.7} />
        </g>
      </svg>
    </At>
  )
}

function Boat({ scene, crew }: { scene: Scene; crew: readonly [EmojiId, EmojiId] }) {
  return (
    <At x={190} y={262} tall={120} wide={210} className={`song-boat ${scene.on ? 'rows' : ''}`}>
      <svg viewBox="0 0 210 120" aria-hidden="true">
        <image href={emojiUrl(crew[0])} x={40} y={2} width={58} height={58} />
        <image href={emojiUrl(crew[1])} x={112} y={2} width={58} height={58} />
        <path d="M48 56Q69 50 90 56L94 84H44Z" fill="#4b8dff" />
        <path d="M120 56Q141 50 162 56L166 84H116Z" fill="#ffcf3f" />
        <path d="M8 66Q105 84 202 66Q196 106 160 110H50Q14 106 8 66Z" fill="#c9773a" />
        <path d="M8 66Q105 84 202 66L200 76Q105 94 10 76Z" fill="#e39a55" />
        <g className="song-oar" style={{ transformOrigin: '105px 76px' }}>
          <path d="M105 76L150 118" stroke="#8a5a34" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={153} cy={120} rx={14} ry={7} fill="#8a5a34" transform="rotate(43 153 120)" />
        </g>
        <path
          className="song-ripple"
          d="M-10 112Q5 104 20 112T50 112T80 112T110 112T140 112T170 112T200 112T230 112V126H-10Z"
          fill="#7fd0ee"
        />
      </svg>
    </At>
  )
}

function Spout({ scene: { mood, on } }: { scene: Scene }) {
  return (
    <>
      <At x={290} y={284} tall={262} wide={190}>
        <svg viewBox="0 0 190 262" aria-hidden="true">
          <rect x={60} y={30} width={130} height={232} fill="#f7d9a8" />
          <path d="M44 34L125 -14L206 34Z" fill="#c9573a" />
          <rect x={104} y={70} width={52} height={56} rx={5} fill="#bfe6fb" stroke="#fff" strokeWidth={6} />
          <path d="M130 70V126M104 98H156" stroke="#fff" strokeWidth={4} />
          <path d="M34 40H190" stroke="#8b89a6" strokeWidth={13} strokeLinecap="round" />
          <path d="M40 40V242Q40 252 30 252H16" fill="none" stroke="#8b89a6" strokeWidth={17} strokeLinejoin="round" />
          <path d="M31 98H49M31 176H49" stroke="#6b6a85" strokeWidth={5} strokeLinecap="round" />
        </svg>
      </At>
      <Thing
        id="sun"
        x={66}
        y={92}
        tall={76}
        className={`song-sun ${mood === 'sun' || mood === 'again' ? 'out' : ''}`}
      />
      <Thing id="raincloud" x={170} y={82} tall={88} className={`song-cloud ${mood === 'rain' ? 'out' : ''}`} />
      <At x={170} y={284} tall={200} wide={200} className={`song-rain ${mood === 'rain' ? 'falls' : ''}`}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M${10 + ((i * 53) % 184)} ${(i * 31) % 90}l-5 20`}
              stroke="#58b4ff"
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
        </svg>
      </At>
      <Thing
        id="spider"
        x={196}
        y={0}
        tall={58}
        className={`song-spider ${!on ? '' : mood === 'climb' || mood === 'again' ? 'climbs' : mood === 'rain' ? 'falls' : 'waits'}`}
      />
    </>
  )
}

/** Where the letters or the words are shown big. */
function Board({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <At x={x} y={y} tall={112} wide={168} className="song-board">
      <b>{children}</b>
    </At>
  )
}

const BINGO = ['B', 'I', 'N', 'G', 'O']
function Tiles({ scene }: { scene: Scene }) {
  // How many are clapped: one more in each verse, and all of them in the last.
  const claps = [0, 1, 2, 3, 5][scene.verse] ?? 0
  return (
    <span className="song-tiles">
      {BINGO.map((letter, i) => (
        <b key={letter} className={scene.syllable === letter ? 'now' : ''}>
          {i < claps ? <img src={emojiUrl('clap')} alt="" draggable={false} /> : letter}
        </b>
      ))}
    </span>
  )
}

/** In the song about the face: what is named. */
const PARTS: Record<string, EmojiId> = {
  眼: 'eyes',
  睛: 'eyes',
  耳: 'ear',
  朵: 'ear',
  鼻: 'nose',
  手: 'hand',
  脚: 'foot',
}

const count = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => i)
const WAVES: readonly Pose[] = ['wave', 'stand']
const CHEERS: readonly Pose[] = ['cheer', 'hips']
const FARM: readonly [EmojiId, number, number][] = [
  ['wholecow', 176, 246],
  ['duck', 232, 284],
  ['wholepig', 292, 250],
  ['sheep', 354, 284],
]

const PLACES: Record<SongId, BackdropId> = {
  twinkle: 'night',
  farm: 'farmyard',
  bus: 'street',
  ducklings: 'lakespring',
  boat: 'river',
  spider: 'garden',
  bingo: 'meadow',
  abc: 'classroom',
  mary: 'field',
  sheep: 'meadow',
  jingle: 'lakewinter',
  kakatua: 'kampung',
  topi: 'kampung',
  dayung: 'river',
  tigers: 'wood',
  newyear: 'villagenight',
  nose: 'room',
  stars: 'nightsky',
}

/** What was named last: it stays on the board until the next. */
function partOf(song: Song, { note }: Scene): EmojiId {
  for (let n = note; n >= 0; n--) {
    const { line, syllable } = song.notes[n]
    const part = PARTS[song.lines[line].words.flat()[syllable].text.replace(/[^\p{L}]+$/u, '')]
    if (part) return part
  }
  return 'nose'
}

const SHOWS: Record<SongId, (scene: Scene, song: Song) => ReactNode> = {
  twinkle: (scene) => (
    <>
      {count(6).map((i) => (
        <Thing
          key={i}
          id="star"
          x={[44, 110, 318, 364, 252, 156][i]}
          y={[70, 128, 78, 142, 50, 52][i]}
          tall={[30, 22, 34, 24, 20, 18][i]}
          className="song-star"
          style={{ animationDelay: `${-i * 0.37}s` }}
        />
      ))}
      <Prop id="twinkle" x={205} y={152} tall={88} className={scene.on ? 'song-sways' : ''} />
      <Singer who="rabbit" poses={WAVES} scene={scene} x={128} y={280} tall={118} />
      <Singer who="bear" poses={WAVES} scene={scene} late={1} x={276} y={280} tall={122} flip />
    </>
  ),
  farm: (scene) => (
    <>
      <Singer who="grandpa" poses={['wave', 'hips']} scene={scene} x={66} y={280} tall={138} />
      {FARM.slice(0, scene.come).map(([id, x, y], i) => (
        <Thing
          key={id + (i === scene.verse ? scene.jumps : '')}
          id={id}
          x={x}
          y={y}
          tall={id === 'duck' ? 54 : id === 'wholecow' ? 100 : 82}
          className={i === scene.verse && scene.jumps > 0 ? 'song-hops' : 'song-comes'}
        />
      ))}
    </>
  ),
  bus: (scene) => <Bus scene={scene} />,
  ducklings: (scene) => (
    <>
      <Prop id="motherduckswim" x={62} y={236} tall={84} className={scene.on ? 'song-sways' : ''} flip />
      {count(scene.come).map((i) => (
        <Prop
          key={i}
          id="ducklingswim"
          x={138 + (i % 5) * 54 + (i > 4 ? -18 : 0)}
          y={i > 4 ? 286 : 240}
          tall={40}
          className="song-comes"
          flip
        />
      ))}
    </>
  ),
  boat: (scene) => (
    <>
      <Boat scene={scene} crew={['bear', 'rabbit']} />
      <Thing id="crocodile" x={338} y={288} tall={92} className={`song-croc ${scene.mood === 'croc' ? 'out' : ''}`} />
    </>
  ),
  spider: (scene) => <Spout scene={scene} />,
  bingo: (scene) => (
    <>
      <Tiles scene={scene} />
      <Singer who="grandpa" poses={WAVES} scene={scene} x={92} y={284} tall={126} />
      <Singer who="dog" poses={CHEERS} scene={scene} x={256} y={284} tall={126} flip />
    </>
  ),
  abc: (scene) => (
    <>
      <Board x={200} y={142}>
        {scene.note < 0 ? 'ABC' : scene.syllable}
      </Board>
      <Singer who="girl" poses={WAVES} scene={scene} x={84} y={286} tall={134} />
      <Singer who="panda" poses={WAVES} scene={scene} late={1} x={316} y={286} tall={134} flip />
    </>
  ),
  mary: (scene) => (
    <>
      <Singer who="girl" poses={['walk', 'stand']} scene={scene} x={246} y={276} tall={140} />
      <Thing id="sheep" x={128} y={282} tall={82} flip className={scene.on ? 'song-trots' : ''} />
    </>
  ),
  sheep: (scene) => (
    <>
      <Thing id="sheep" x={110} y={270} tall={116} flip className={`song-black ${scene.on ? 'song-sways' : ''}`} />
      {count(scene.come).map((i) => (
        <Prop key={i} id="sack" x={220 + i * 62} y={280} tall={70} className="song-comes" />
      ))}
    </>
  ),
  jingle: (scene) => (
    <>
      <At x={120} y={278} tall={126} wide={210} className={`song-sleigh ${scene.on ? 'rows' : ''}`}>
        <svg viewBox="0 0 250 150" aria-hidden="true">
          <image href={emojiUrl('panda')} x={22} y={14} width={66} height={66} />
          <image href={emojiUrl('rabbit')} x={80} y={10} width={66} height={66} />
          <path
            d="M6 58Q0 40 14 40Q22 74 54 74H150Q172 74 172 52Q186 60 180 88Q174 118 140 118H46Q12 116 6 58Z"
            fill="#d23a52"
          />
          <path d="M14 78Q30 92 56 92H178" fill="none" stroke="#ffc62e" strokeWidth={5} strokeLinecap="round" />
          <path
            d="M50 118V134M132 118V134M14 134H190Q214 134 214 116"
            fill="none"
            stroke="#8a5a34"
            strokeWidth={7}
            strokeLinecap="round"
          />
        </svg>
      </At>
      <Thing key={scene.note} id="bell" x={64} y={92} tall={58} className={scene.on ? 'song-rings' : ''} />
      <Thing id="bell" x={336} y={92} tall={58} flip />
      <Thing id="wholehorse" x={306} y={280} tall={140} flip className={scene.on ? 'song-trots' : ''} />
    </>
  ),
  kakatua: (scene) => (
    <>
      <At x={282} y={232} tall={150} wide={150} className="song-window">
        <svg viewBox="0 0 150 150" aria-hidden="true">
          <rect x={6} y={6} width={138} height={120} rx={6} fill="#8a5a34" />
          <rect x={18} y={18} width={114} height={98} fill="#4b3550" />
          <path d="M18 18H52Q50 66 18 92ZM132 18H98Q100 66 132 92Z" fill="#ffcf3f" />
          <rect x={0} y={118} width={150} height={15} rx={5} fill="#a8713f" />
        </svg>
      </At>
      <Thing id="parrot" x={282} y={206} tall={92} className={scene.on ? 'song-sways' : ''} flip />
      <Singer
        who="grandma"
        poses={scene.mood === 'dance' ? ['cheer', 'hips', 'wave'] : ['stand', 'wave', 'wave']}
        scene={scene}
        x={112}
        y={286}
        tall={144}
      />
    </>
  ),
  topi: (scene) => (
    <>
      <Singer who="boy" poses={['head', 'head'].map(() => 'stand')} scene={scene} x={136} y={288} tall={146} />
      <Singer who="monkey" poses={['hips', 'stand', 'stand']} scene={scene} x={268} y={288} tall={140} flip />
      <Thing key={`a${scene.beat}`} id="hat" x={136} y={178} tall={62} className={scene.on ? 'song-bobs' : ''} />
      <Thing key={`b${scene.beat}`} id="hat" x={268} y={178} tall={62} className={scene.on ? 'song-bobs' : ''} />
    </>
  ),
  dayung: (scene) => (
    <>
      <Boat scene={scene} crew={['monkey', 'woman']} />
      <Thing id="crocodile" x={338} y={288} tall={92} className={`song-croc ${scene.mood === 'croc' ? 'out' : ''}`} />
    </>
  ),
  tigers: (scene) => (
    <>
      <Singer who="tiger" poses={['run', 'walk']} scene={scene} x={136} y={280} tall={142} />
      <Singer who="tiger" poses={['walk', 'run']} scene={scene} x={264} y={280} tall={142} />
    </>
  ),
  newyear: (scene) => (
    <>
      {count(Math.min(4, scene.come + 1)).map((i) => (
        <Thing
          key={i}
          id="lantern"
          x={[200, 92, 308, 30][i]}
          y={[88, 104, 104, 84][i]}
          tall={66}
          className="song-swings"
        />
      ))}
      <Singer who="panda" poses={CHEERS} scene={scene} wears="scarf-red" x={130} y={284} tall={138} />
      <Singer who="girl" poses={CHEERS} scene={scene} wears="dress-red" late={1} x={262} y={284} tall={138} />
      <Prop id="firecrackers" x={350} y={280} tall={104} className={scene.on ? 'song-trots' : ''} />
    </>
  ),
  nose: (scene, song) => (
    <>
      <Board x={200} y={134}>
        <img src={emojiUrl(partOf(song, scene))} alt="" draggable={false} />
      </Board>
      <Singer who="girl" poses={['cheer', 'stand']} scene={scene} x={96} y={286} tall={138} />
      <Singer who="monkey" poses={['hips', 'cheer']} scene={scene} x={304} y={286} tall={138} flip />
    </>
  ),
  stars: (scene) => (
    <>
      {count(Math.min(7, scene.come)).map((i) => (
        <Thing
          key={`${i}-${i === scene.jumps - 1 ? 'now' : ''}`}
          id="star"
          x={52 + i * 50}
          y={[96, 70, 110, 76, 112, 68, 98][i]}
          tall={42}
          className={i === scene.jumps - 1 ? 'song-hops' : 'song-comes'}
        />
      ))}
      <Singer who="panda" poses={WAVES} scene={scene} x={150} y={284} tall={134} />
      <Singer who="cat" poses={WAVES} scene={scene} late={1} x={254} y={284} tall={130} flip />
    </>
  ),
}

export function SongStage({ song, scene }: { song: Song; scene: Scene }) {
  return (
    <span className={`song-stage ${scene.on ? 'on' : ''}`}>
      <Backdrop place={PLACES[song.id]} />
      {SHOWS[song.id](scene, song)}
    </span>
  )
}

/** A record in its sleeve. */
export function Sleeve({ cover, colour }: { cover: EmojiId; colour: string }) {
  return (
    <span className="song-sleeve" style={{ background: colour }}>
      <img src={emojiUrl(cover)} alt="" draggable={false} />
    </span>
  )
}
