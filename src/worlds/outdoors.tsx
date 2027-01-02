/** Places under the open sky. */
import { Bunting, Bush, Cloud, Fence, Flower, Friend, Grass, Hills, House, Pine, Put, Tree } from './pieces'
import type { Place } from './places'
import { Lily, Mushroom, Reeds, Sunflower } from './things'

const DAY = 'linear-gradient(#cdeafd, #eef8ff 42%, #fdf7e6 62%)'

const clouds = (
  <>
    <Cloud x={430} y={70} s={1.2} />
    <Cloud x={760} y={38} s={0.9} />
    <Cloud x={180} y={40} />
    <Cloud x={1040} y={84} s={1.3} />
  </>
)

const meadow = (
  <>
    <Hills line="250C140 170 260 176 400 226S700 150 860 214S1100 190 1200 226" c="#d3eec6" />
    <Hills line="290C200 232 380 250 560 282S900 226 1200 282" c="#bce5ab" />
  </>
)

/** Numbers: a small station by the railway. */
export const railway: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <Tree x={300} y={306} s={0.9} />
      <Tree x={905} y={300} s={1.05} />
      <Pine x={1010} y={304} s={0.9} />
      <Pine x={170} y={306} s={0.8} />
      <Hills line="312C300 296 800 304 1200 314" c="#a8dc98" />
      <Put x={452} y={334}>
        <rect x={-62} y={-64} width={124} height={66} fill="#ffe6bb" />
        <path d="M-78-62L-54-96H54L78-62Z" fill="#f0897b" />
        <path d="M-12 2v-38a12 12 0 0 1 24 0V2Z" fill="#b07d56" />
        <g className="w-glow" fill="#cdeafd" stroke="#fff" strokeWidth={4}>
          <rect x={-48} y={-46} width={24} height={24} rx={2} />
          <rect x={24} y={-46} width={24} height={24} rx={2} />
        </g>
        <circle cx={0} cy={-78} r={11} fill="#fff" stroke="#c96b5e" strokeWidth={3} />
        <path d="M0-85v7h5" stroke="#4a4668" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </Put>
      <rect x={370} y={334} width={170} height={12} rx={3} fill="#e2cfae" />
      <path d="M0 366H1200v20H0Z" fill="#dccdb3" />
      <path d={Array.from({ length: 41 }, (_, i) => `M${i * 30} 362h13v26h-13Z`).join('')} fill="#b99671" />
      <path d="M0 366H1200M0 382H1200" stroke="#8f9bab" strokeWidth={4} />
      <Put x={690} y={366} s={1.1} does="w-roll">
        <g className="w-puff" fill="#fff">
          <circle cx={34} cy={-84} r={10} />
          <circle cx={22} cy={-102} r={14} />
          <circle cx={4} cy={-122} r={18} />
        </g>
        <path d="M-58-62h48v46h-48Z" fill="#5aa9e6" />
        <path d="M-64-70h60v10h-60Z" fill="#3f86c0" />
        <rect x={-48} y={-52} width={28} height={20} rx={3} fill="#e6f5ff" />
        <path d="M-12-44h62a14 14 0 0 1 0 28h-62Z" fill="#6bbcf5" />
        <path d="M26-44v-22h-6v-8h26v8h-6v22Z" fill="#3f86c0" />
        <path d="M56-16l14 14H48Z" fill="#ffcf5c" />
        <g fill="#4a5c78">
          <circle cx={-44} cy={-8} r={11} />
          <circle cx={-14} cy={-8} r={11} />
          <circle cx={22} cy={-8} r={11} />
          <circle cx={46} cy={-7} r={9} />
        </g>
      </Put>
      <Put x={826} y={362}>
        <path d="M-3 2v-92h6V2Z" fill="#7c879a" />
        <rect x={-12} y={-122} width={24} height={44} rx={8} fill="#4a5c78" />
        <circle cx={0} cy={-110} r={7} fill="#8b93a8" />
        <circle className="w-light" cx={0} cy={-91} r={7} fill="#7ee08c" />
      </Put>
      <Hills line="392C300 386 800 390 1200 390" c="#98d389" />
    </>
  ),
}

/** Shapes: a street where no house looks like the one beside it. */
export const street: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <House x={170} y={338} wall="#ffd9c2" roof="#ef8f7c" w={96} h={92} />
      <House x={292} y={338} wall="#d9e9ff" roof="#7aa7e8" kind="round" h={70} door="#5e86c9" />
      <House x={416} y={338} wall="#fff0c4" roof="#f2b64e" kind="flat" w={88} h={104} door="#d9822b" />
      <House x={540} y={338} wall="#dff3d8" roof="#74bf86" w={98} h={76} door="#4f9a63" />
      <House x={672} y={338} wall="#f4dcf3" roof="#c48ad6" kind="round" w={92} h={86} door="#9a5fb0" />
      <House x={790} y={338} wall="#ffe0e0" roof="#ee7f8e" w={78} h={98} door="#c9566a" />
      <House x={910} y={338} wall="#d8f2ef" roof="#5fbdb3" kind="flat" w={94} h={78} door="#3b968c" />
      <House x={1036} y={338} wall="#fff0c4" roof="#ef9d5c" w={100} h={90} door="#b86f33" />
      <Tree x={604} y={342} s={0.62} />
      <Tree x={354} y={342} s={0.6} />
      <Tree x={852} y={342} s={0.62} />
      <rect x={0} y={338} width={1200} height={20} fill="#e9e3ee" />
      <rect x={0} y={356} width={1200} height={70} fill="#c9c6d8" />
      <path d="M0 382H1200" stroke="#fff" strokeWidth={5} strokeDasharray="36 30" />
      <Friend is="cat" x={476} y={352} size={34} does="w-hop" />
    </>
  ),
}

/** More or less: everything grows here in three sizes. */
export const leaves: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <Bush x={250} y={318} s={1.3} />
      <Bush x={980} y={318} s={1.5} leaf="#93d79a" />
      <Hills line="318C240 300 620 326 1200 312" c="#a8dc98" />
      <Sunflower x={410} y={336} s={58} />
      <Sunflower x={462} y={338} s={96} />
      <Sunflower x={520} y={336} s={136} />
      <Mushroom x={650} y={356} s={0.62} c="#f58d8d" />
      <Mushroom x={714} y={360} s={0.95} c="#f2766f" />
      <Mushroom x={800} y={362} s={1.35} c="#ee6a62" />
      <Friend is="snail" x={586} y={376} size={42} does="w-hop" />
      <Grass x={430} y={384} />
      <Grass x={760} y={392} s={1.2} />
      <Grass x={330} y={362} s={1.3} />
      <Grass x={900} y={372} s={1.2} />
      <Flower x={1010} y={372} s={1.2} c="#c79bff" />
      <Flower x={220} y={370} s={1.1} c="#ff9fc4" />
      <Flower x={120} y={352} c="#fff" />
    </>
  ),
}

/** Letters: a pond. */
export const pond: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <Tree x={250} y={290} s={0.9} />
      <Tree x={960} y={286} s={1.1} />
      <path d="M0 420V318C160 276 330 286 600 288S1060 280 1200 322V420Z" fill="#efe3c0" />
      <path d="M0 420V338C170 292 340 300 600 302S1050 296 1200 342V420Z" fill="#a9dcf3" />
      <path
        className="w-drift"
        d="M420 342q14-8 28 0t28 0M690 334q12-7 24 0t24 0M540 388q14-8 28 0t28 0M260 372q14-8 28 0t28 0M900 366q14-8 28 0t28 0"
        stroke="#fff"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
        opacity={0.8}
      />
      <Reeds x={404} y={322} />
      <Reeds x={812} y={320} s={1.15} />
      <Reeds x={1010} y={324} s={0.9} />
      <Lily x={470} y={374} blooms />
      <Lily x={760} y={372} s={1.2} />
      <Lily x={800} y={392} s={0.8} blooms />
      <Friend is="duck" x={600} y={362} size={66} does="w-hop" />
      <Friend is="duck" x={664} y={372} size={36} does="w-hop w-later" />
      <Friend is="duck" x={704} y={376} size={36} does="w-hop w-last" />
    </>
  ),
}

/** Patterns: flowers in a row, in turn, and the bees that live beside them. */
export const bees: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <Put x={800} y={318} s={1.5}>
        <path d="M-7 2L-4-90h9L8 2Z" fill="#a97a52" />
        <path d="M2-66Q-36-84-58-80" stroke="#a97a52" strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={2} cy={-112} r={36} fill="#7cc98a" />
        <circle cx={30} cy={-90} r={24} fill="#62b374" />
        <circle cx={-26} cy={-98} r={24} fill="#74c183" />
        <g className="w-ring">
          <path d="M-50-78v10" stroke="#a97a52" strokeWidth={3} />
          <path d="M-66-40q-5-28 16-29 21 1 16 29-16 7-32 0Z" fill="#f5bd4f" />
          <path d="M-67-50q17 6 34 0M-63-60q13 5 26 0" stroke="#dd9a2a" strokeWidth={3} fill="none" />
          <circle cx={-50} cy={-44} r={4.5} fill="#8a5a1d" />
        </g>
      </Put>
      <Tree x={240} y={306} s={1.1} />
      <Hills line="318C240 304 620 322 1200 312" c="#a8dc98" />
      {Array.from({ length: 18 }, (_, i) => (
        <Flower
          key={i}
          x={92 + i * 60}
          y={362}
          s={1.35}
          c={i % 2 ? '#ffd166' : '#ff8fab'}
          heart={i % 2 ? '#e8923a' : '#ffe27a'}
        />
      ))}
      <Friend is="bee" x={560} y={276} size={40} does="w-loop" />
      <Friend is="bee" x={460} y={238} size={32} does="w-loop w-later" />
      <Hills line="384C300 376 800 384 1200 380" c="#98d389" />
    </>
  ),
}

/** Number bonds: the farm of the hen with the eggs. */
export const farm: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <path
        d="M0 300q300-40 620-14M640 280q260-34 560 10"
        stroke="#f0dfa4"
        strokeWidth={16}
        fill="none"
        opacity={0.8}
      />
      <Put x={450} y={334} s={1.1}>
        <path d="M-74 2v-74l34-44h80l34 44V2Z" fill="#ef8078" />
        <path d="M-86-66l42-54h88l42 54-12 7-36-48h-76l-36 48Z" fill="#b6544e" />
        <path d="M-28 2v-50h56V2Z" fill="#fff3e2" />
        <path d="M-28 2L28-48M28 2L-28-48M-28-48h56V2h-56Z" stroke="#d9706a" strokeWidth={5} fill="none" />
        <rect
          className="w-glow"
          x={-12}
          y={-92}
          width={24}
          height={20}
          rx={3}
          fill="#cdeafd"
          stroke="#fff"
          strokeWidth={4}
        />
      </Put>
      <Tree x={250} y={326} s={1.1} />
      <Tree x={990} y={322} s={1.2} />
      <Hills line="330C300 318 820 334 1200 322" c="#a8dc98" />
      <Fence from={596} to={882} y={346} />
      <Put x={690} y={372}>
        <path d="M-44 2q-8-22 6-26h76q14 4 6 26Z" fill="#e9c46a" />
        <path d="M-40-4l-14-6M40-4l14-6M-20 0l-10 8M22 0l10 8" stroke="#d9a93f" strokeWidth={4} strokeLinecap="round" />
        <g fill="#fffaf0" stroke="#eadfca" strokeWidth={1.5}>
          <ellipse cx={-22} cy={-26} rx={10} ry={12} />
          <ellipse cx={0} cy={-29} rx={10} ry={12} />
          <ellipse cx={22} cy={-26} rx={10} ry={12} />
        </g>
        <path d="M-44-14q44 12 88 0l2 16h-92Z" fill="#f2d27e" />
      </Put>
      <Friend is="chicken" x={600} y={378} size={60} does="w-hop" />
      <Friend is="chick" x={780} y={384} size={32} does="w-hop w-later" />
      <Friend is="chick" x={548} y={390} size={28} does="w-hop w-last" />
      <Grass x={420} y={376} />
      <Grass x={850} y={384} s={1.2} />
      <Flower x={330} y={376} c="#fff" />
      <Flower x={960} y={366} c="#ffb3c7" s={1.1} />
    </>
  ),
}

/** Dot to dot: an evening with the first stars. */
export const evening: Place = {
  sky: 'linear-gradient(#bcc8f2, #dcdcf7 38%, #ffeadb 68%)',
  top: (
    <>
      <path d="M810 26a40 40 0 1 0 32 62 33 33 0 0 1-32-62Z" fill="#fff3c0" />
      {[
        [300, 40, 7],
        [402, 96, 9],
        [470, 34, 6],
        [560, 70, 8],
        [650, 24, 6],
        [700, 110, 7],
        [900, 120, 8],
        [1010, 40, 9],
        [180, 90, 8],
        [90, 30, 6],
        [1120, 96, 7],
      ].map(([x, y, r], i) => (
        <path
          key={x}
          className={i % 2 ? 'w-twinkle' : 'w-twinkle w-later'}
          d={`M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}Z`}
          fill="#fff"
        />
      ))}
    </>
  ),
  ground: (
    <>
      <Hills line="244C140 170 300 180 440 226S720 160 880 214S1100 196 1200 230" c="#c9c6ea" />
      <Hills line="300C220 236 380 254 600 292S940 236 1200 290" c="#a9b4dc" />
      <Pine x={260} y={318} leaf="#7f95c4" />
      <Pine x={320} y={322} leaf="#8ba0cc" s={0.8} />
      <Pine x={930} y={312} leaf="#7f95c4" s={1.1} />
      <Pine x={1000} y={316} leaf="#8ba0cc" s={0.85} />
      <Hills line="326C260 308 700 330 1200 318" c="#8fa3cf" />
      <Put x={480} y={352} s={1.15}>
        <path d="M-58 2L0-74L58 2Z" fill="#ffb86b" />
        <path d="M-58 2L0-74L-12 2Z" fill="#f59f4c" />
        <path className="w-glow" d="M-12 2L8-44L30 2Z" fill="#fff0b8" />
      </Put>
      <Put x={706} y={366} s={1.1}>
        <path d="M0-44L-22 2M0-44L22 2M0-44V2" stroke="#5b6694" strokeWidth={6} strokeLinecap="round" />
        <g className="w-look">
          <path d="M-46-32L34-78l10 18-80 46Z" fill="#6b78b4" />
          <path d="M34-82l14-8 14 24-14 8Z" fill="#8e9ad0" />
          <path d="M-54-30l10-6 8 14-10 6Z" fill="#8e9ad0" />
        </g>
      </Put>
      <Friend is="fox" x={628} y={372} size={56} does="w-hop" />
      <Hills line="386C300 378 800 386 1200 382" c="#8095c4" />
    </>
  ),
}

/** Tick tock: the roofs of the town, with a bell. */
export const town: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      <Hills line="250C140 180 260 186 400 226S700 170 860 214S1100 190 1200 226" c="#dcefd0" />
      <House x={214} y={372} wall="#ffe3c9" roof="#e88f7d" w={120} h={128} />
      <House x={338} y={372} wall="#dfe9fb" roof="#86a9df" w={108} h={104} />
      <House x={452} y={372} wall="#fff1cf" roof="#eab057" w={112} h={120} kind="flat" />
      <House x={868} y={372} wall="#e4f3dc" roof="#7fc08c" w={116} h={112} />
      <House x={990} y={372} wall="#f6e0f0" roof="#cb93cf" w={110} h={134} />
      <House x={1108} y={372} wall="#ffe3c9" roof="#e88f7d" w={110} h={100} kind="round" />
      <Put x={606} y={374}>
        <rect x={-46} y={-178} width={92} height={182} fill="#fbe9d2" />
        <path d="M-58-176L0-252L58-176Z" fill="#7fa6d9" />
        <circle cx={0} cy={-256} r={6} fill="#f2c14e" />
        <path d="M-26-96v-44a26 26 0 0 1 52 0v44Z" fill="#cfe2f5" />
        <g className="w-ring">
          <path d="M0-162v10" stroke="#a97a2e" strokeWidth={4} />
          <path d="M-18-108q6-10 6-26 0-18 12-18t12 18q0 16 6 26Z" fill="#f5c04a" />
          <circle cx={0} cy={-104} r={5} fill="#c98f2b" />
        </g>
        <path d="M-15 4v-46a15 15 0 0 1 30 0V4Z" fill="#a97a52" />
        <path d="M-46-84h92" stroke="#ecd3b0" strokeWidth={6} />
      </Put>
      <House x={738} y={372} wall="#ffdede" roof="#ea8494" w={112} h={96} />
      <rect x={0} y={370} width={1200} height={56} fill="#e6dfe8" />
      <path d="M0 386H1200" stroke="#d3cad8" strokeWidth={4} strokeDasharray="44 8" />
      <Friend is="bird" x={520} y={250} size={32} does="w-hop" />
      <Friend is="bird" x={486} y={250} size={26} does="w-hop w-later" />
      <Tree x={676} y={378} s={0.72} />
      <Tree x={398} y={378} s={0.66} />
    </>
  ),
}

/** Ladybird path: a lawn with daisies. */
export const lawn: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      <Hills line="196C140 130 300 150 440 176S720 120 880 166S1100 146 1200 180" c="#d3eec6" />
      <Bush x={300} y={216} s={1.1} />
      <Bush x={430} y={212} leaf="#93d79a" />
      <Bush x={770} y={212} s={1.15} />
      <Bush x={920} y={214} leaf="#93d79a" />
      <Tree x={1060} y={214} s={0.9} />
      <Tree x={160} y={216} />
      <Hills line="214C300 200 800 212 1200 206" c="#bfe7ae" />
      <Hills line="300C240 270 640 306 1200 282" c="#afdf9e" />
      {[
        [404, 268],
        [452, 330],
        [520, 372],
        [596, 262],
        [690, 330],
        [748, 264],
        [800, 372],
        [240, 290],
        [330, 360],
        [900, 318],
        [990, 272],
        [1080, 350],
        [130, 350],
      ].map(([x, y], i) => (
        <Flower
          key={x}
          x={x}
          y={y}
          s={0.9 + (i % 3) * 0.15}
          c={['#fff', '#ffc2d4', '#fff', '#ffe08a'][i % 4]}
          heart="#ffcf4d"
        />
      ))}
      <Grass x={428} y={300} />
      <Grass x={640} y={386} s={1.2} />
      <Grass x={720} y={296} />
      <Grass x={860} y={388} s={1.2} />
      <Grass x={280} y={388} />
      <Friend is="hedgehog" x={470} y={396} size={44} does="w-hop" />
      <Friend is="butterfly" x={764} y={232} size={34} does="w-loop" />
    </>
  ),
}

/** Bridge builder: mountains with snow. */
export const mountains: Place = {
  sky: 'linear-gradient(#c7e6fb, #e9f6ff 46%, #fdf7e6 68%)',
  top: clouds,
  ground: (
    <>
      <path d="M20 340L200 170L390 340Z" fill="#c3cdea" />
      <path d="M200 170l42 38-22 14-20-12-24 18-20-20Z" fill="#fff" />
      <path d="M290 340L470 160L660 340Z" fill="#b4c1e4" />
      <path d="M470 160l44 42-24 14-20-12-26 20-20-22Z" fill="#fff" />
      <path d="M560 340L742 186L930 340Z" fill="#c3cdea" />
      <path d="M742 186l40 32-22 12-18-10-24 16-18-16Z" fill="#fff" />
      <path d="M850 340L1040 164L1230 340Z" fill="#b4c1e4" />
      <path d="M1040 164l44 40-24 14-20-12-26 20-20-22Z" fill="#fff" />
      <Hills line="304C220 262 400 276 600 296S940 262 1200 298" c="#bce5ab" />
      <Pine x={394} y={326} s={1.1} />
      <Pine x={452} y={332} s={0.8} leaf="#83c79b" />
      <Pine x={806} y={324} s={1.15} />
      <Pine x={754} y={330} s={0.8} leaf="#83c79b" />
      <Pine x={250} y={326} />
      <Pine x={940} y={328} s={0.9} leaf="#83c79b" />
      <Pine x={1060} y={322} s={1.2} />
      <Hills line="334C300 318 800 336 1200 326" c="#a8dc98" />
      <Put x={600} y={366} s={1.2}>
        <path d="M-34 2v-36L0-62l34 28V2Z" fill="#d9a877" />
        <path d="M-44-30L0-66l44 36-7 8L0-53l-37 31Z" fill="#a9724a" />
        <path d="M-10 2v-26h20V2Z" fill="#8a5a3b" />
        <rect className="w-glow" x={16} y={-28} width={12} height={12} fill="#fff0b8" />
        <path className="w-puff" d="M18-58a7 7 0 0 1 2-14 9 9 0 0 1 16-4 7 7 0 0 1 2 14Z" fill="#fff" />
      </Put>
      <Friend is="goat" x={700} y={378} size={48} does="w-hop" />
      <Flower x={470} y={382} c="#fff" />
      <Grass x={540} y={388} />
    </>
  ),
}

const stall = (x: number, c: string, wall: string, thing: 'cake' | 'bread' | 'apple' | 'gift' | 'rose' | 'book') => (
  <Put x={x} y={346}>
    <rect x={-62} y={-150} width={124} height={152} fill={wall} />
    <rect
      className="w-glow"
      x={-48}
      y={-74}
      width={60}
      height={50}
      rx={4}
      fill="#e2f3ff"
      stroke="#fff"
      strokeWidth={5}
    />
    <Friend is={thing} x={-18} y={-26} size={38} />
    <path d="M22 2v-74h32V2Z" fill={c} />
    <circle cx={48} cy={-34} r={3.5} fill="#fff" />
    <path
      d="M-70-106h140l8 26a11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0 11 11 0 0 1-22 0Z"
      fill={c}
    />
    <path
      d="M-44-106h22l-2 26a11 11 0 0 1-22 0ZM2-106h20l2 26a11 11 0 0 1-22 0ZM44-106h20l10 26a11 11 0 0 1-22 0Z"
      fill="#fff"
      opacity={0.65}
    />
    <rect x={-66} y={-158} width={132} height={10} rx={3} fill={c} />
  </Put>
)

/** Star shop: a street of little shops. */
export const shops: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      <Hills line="250C140 180 260 186 400 226S700 170 860 214S1100 190 1200 226" c="#dcefd0" />
      {stall(136, '#f2b64e', '#fff6dd', 'gift')}
      {stall(276, '#7db8ff', '#eaf4ff', 'book')}
      {stall(416, '#f58d9e', '#fff0f0', 'cake')}
      {stall(780, '#74c68c', '#effaf0', 'apple')}
      {stall(640, '#f2a65a', '#fff3e4', 'bread')}
      {stall(920, '#c48ad6', '#f8eefb', 'rose')}
      {stall(1060, '#7db8ff', '#eaf4ff', 'book')}
      <Tree x={528} y={350} s={0.9} />
      <rect x={0} y={346} width={1200} height={80} fill="#ece4ea" />
      <path
        d="M0 368H1200M80 346v22M240 346v22M400 346v22M560 346v22M720 346v22M880 346v22M1040 346v22"
        stroke="#d9cedb"
        strokeWidth={3}
      />
      <Friend is="dog" x={574} y={386} size={44} does="w-hop" />
    </>
  ),
}

/** Fair shares: the park of the picnic. */
export const park: Place = {
  sky: DAY,
  top: clouds,
  ground: (
    <>
      {meadow}
      <Tree x={400} y={312} s={1.2} />
      <Tree x={802} y={308} s={1.3} leaf="#93d79a" dark="#79c489" />
      <Tree x={210} y={314} />
      <Tree x={1000} y={312} s={1.1} />
      <Hills line="314C300 300 820 318 1200 308" c="#a8dc98" />
      <Put x={600} y={346}>
        <path d="M-60-40h120v9h-120ZM-60-24h120v9h-120Z" fill="#cf9d6c" />
        <path d="M-48-44v46M48-44v46" stroke="#a97a52" strokeWidth={7} strokeLinecap="round" />
      </Put>
      <Friend is="squirrel" x={610} y={326} size={42} does="w-hop" />
      <Flower x={470} y={376} c="#fff" />
      <Flower x={720} y={384} c="#ffb3c7" />
      <Flower x={860} y={372} c="#ffe08a" />
      <Flower x={320} y={380} c="#c79bff" />
      <Grass x={540} y={390} />
      <Grass x={660} y={376} />
    </>
  ),
}

/** Jungle drums: big leaves. */
export const jungle: Place = {
  sky: 'linear-gradient(#cdeed9, #e9f8ea 46%, #f6f6dc)',
  ground: (
    <>
      <Hills line="236C140 150 280 170 420 210S700 140 880 196S1080 166 1200 214" c="#bfe6c6" />
      <Hills line="286C200 226 380 246 560 276S900 222 1200 280" c="#a2d9ad" />
      {[
        [170, 1.3, -14],
        [396, 1, 10],
        [830, 1.1, -12],
        [1040, 1.35, 12],
      ].map(([x, s, lean]) => (
        <g key={x} transform={`translate(${x} 330) scale(${s}) rotate(${lean})`}>
          <g className="w-sway" fill="#6fbf83">
            <path d="M0 4Q-70-30-84-104-20-86 0 4Z" />
            <path d="M0 4Q-30-70 0-142 30-70 0 4Z" fill="#82cc93" />
            <path d="M0 4Q70-30 84-104 20-86 0 4Z" />
            <path d="M0 4Q-80 0-116-44-44-56 0 4ZM0 4Q80 0 116-44 44-56 0 4Z" fill="#5fb276" />
          </g>
        </g>
      ))}
      <Hills line="322C260 304 700 330 1200 314" c="#8fcf9b" />
      <Friend is="parrot" x={724} y={352} size={54} does="w-hop" />
      <Friend is="monkey" x={480} y={366} size={56} does="w-hop w-later" />
      <Flower x={600} y={376} c="#ff9f5c" s={1.2} />
      <Flower x={300} y={370} c="#ff8fab" s={1.2} />
      <Flower x={920} y={366} c="#ffd166" s={1.2} />
      <Grass x={560} y={392} c="#5fb276" s={1.3} />
      <Grass x={800} y={390} c="#5fb276" s={1.3} />
    </>
  ),
}

/** Puppets: the fair where the little theatre stands. */
export const fair: Place = {
  sky: 'linear-gradient(#dcd8fb, #f4ecfd 46%, #fff3e2 70%)',
  top: <Bunting from={-20} to={1220} y={10} sag={40} />,
  ground: (
    <>
      <Hills line="250C140 180 260 186 400 226S700 170 860 214S1100 190 1200 226" c="#d9e8c8" />
      <Put x={430} y={336} s={1.25}>
        <path d="M-70 2v-50h140V2Z" fill="#fff4f4" />
        <path d="M-70 2v-50h28V2ZM-14 2v-50h28V2ZM42 2v-50h28V2Z" fill="#f79aa6" />
        <path d="M-84-44L0-122L84-44Z" fill="#fff4f4" />
        <path d="M-84-44L0-122L-50-44ZM-17-44L0-122L17-44ZM50-44L0-122L84-44Z" fill="#f2808f" />
        <path className="w-flutter" d="M0-122v-26l26 9-26 9" fill="#ffd166" stroke="#d9a441" strokeWidth={2.5} />
        <path d="M-15 2Q-14-40 0-46 14-40 15 2Z" fill="#a8566a" />
      </Put>
      <Put x={788} y={336}>
        <g className="w-turn">
          <circle cx={0} cy={-112} r={78} fill="none" stroke="#a9b8e6" strokeWidth={7} />
          <path d="M0-190V-34M-78-112H78M-55-167L55-57M55-167L-55-57" stroke="#bccaf0" strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <circle
              key={i}
              cx={Math.round(Math.cos((i * Math.PI) / 4) * 78)}
              cy={-112 + Math.round(Math.sin((i * Math.PI) / 4) * 78)}
              r={12}
              fill={['#ff8f8f', '#ffd166', '#7fd1ae', '#7db8ff'][i % 4]}
            />
          ))}
        </g>
        <path d="M0-112L-38 2M0-112L38 2" stroke="#8e9fd6" strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={-112} r={10} fill="#8e9fd6" />
      </Put>
      <Tree x={220} y={334} />
      <Tree x={1000} y={330} s={1.1} />
      <Hills line="330C300 318 820 334 1200 322" c="#bfe2ab" />
      <Put x={610} y={374}>
        <path d="M-34 2v-36h68V2Z" fill="#ffd98a" />
        <path d="M-42-34h84l-6-16h-72Z" fill="#f2a65a" />
        <path d="M-2-50v-34" stroke="#b98b5e" strokeWidth={3} />
        <circle cx={-2} cy={-96} r={16} fill="#ffb3d1" />
        <circle cx={10} cy={-88} r={11} fill="#ffc6dc" />
      </Put>
      <Friend is="rabbit" x={550} y={384} size={48} does="w-hop" />
      <Friend is="bear" x={676} y={388} size={50} does="w-hop w-later" />
    </>
  ),
}
