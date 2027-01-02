/** Rooms, and places that are lit up in the evening. Their walls go all the way up. */
import { Books, Bunting, Flower, Floor, Friend, Hills, Lantern, Put, Shelf, Stripes, Window } from './pieces'
import type { Place } from './places'
import { Balloon, Batik, Gear, Present, Rug, Skirting, Wall } from './things'

/** Sums and the party graphs: a birthday. */
export const party: Place = {
  sky: '#ffeef1',
  top: <Bunting from={-20} to={1220} y={10} sag={40} />,
  ground: (
    <>
      <Wall c="#ffeef1" upTo={330} />
      <Stripes c="#ffdbe3" upTo={330} />
      <Skirting y={324} />
      <Floor y={322} c="#f6d9b4" line="#e8c493" />
      <Balloon x={404} y={330} c="#ff9f9f" />
      <Balloon x={440} y={342} c="#8ecbff" does="w-float w-later" />
      <Balloon x={806} y={334} c="#ffd166" />
      <Balloon x={772} y={346} c="#a9dca0" does="w-float w-later" />
      <Balloon x={240} y={330} c="#c9a8f0" />
      <Balloon x={980} y={330} c="#ff9fc4" does="w-float w-later" />
      <Put x={600} y={368}>
        <path d="M-112-62h224l10 64h-244Z" fill="#fff" />
        <path
          d="M-112-62h224l4 26q-16 14-29 0-15 14-29 0-15 14-29 0-15 14-29 0-15 14-29 0-15 14-29 0-15 14-29 0-14 14-29 0Z"
          fill="#ff9fb2"
        />
        <Friend is="cake" x={0} y={-58} size={78} does="w-hop" />
        <Friend is="cupcake" x={-70} y={-58} size={36} />
        <Friend is="cupcake" x={72} y={-58} size={36} />
      </Put>
      <Present x={470} y={388} c="#8ecbff" band="#fff3c9" />
      <Present x={740} y={390} s={0.85} c="#a9dca0" band="#ff8f9f" />
      <Present x={310} y={384} c="#ffd166" band="#f2808f" />
      <Present x={900} y={384} c="#c9a8f0" band="#fff" />
    </>
  ),
}

/** Odd one out: the moon, and who lives there. */
export const moon: Place = {
  sky: 'linear-gradient(#ccc6f3, #e5defa 45%, #f6eefb 70%)',
  top: (
    <>
      {[
        [90, 40],
        [220, 110],
        [380, 50],
        [452, 120],
        [540, 30],
        [690, 96],
        [770, 28],
        [860, 130],
        [1000, 60],
        [1130, 120],
      ].map(([x, y], i) => (
        <circle
          key={x}
          className={i % 2 ? 'w-twinkle' : 'w-twinkle w-later'}
          cx={x}
          cy={y}
          r={4 + (i % 3)}
          fill="#fff"
        />
      ))}
      <g transform="translate(440 74) rotate(-18)">
        <circle r={24} fill="#ffc58a" />
        <path d="M-20-12q20 8 40-2M-23 4q24 8 46-2" stroke="#f3ab66" strokeWidth={5} fill="none" />
        <ellipse rx={42} ry={10} fill="none" stroke="#fff" strokeWidth={5} />
      </g>
      <circle cx={752} cy={70} r={22} fill="#9fd4f5" />
      <path d="M738 56q12-8 20 2t-8 14-12-4ZM752 84q10-6 18 0-6 10-18 0Z" fill="#a9dca0" />
    </>
  ),
  ground: (
    <>
      <Hills line="260C160 190 320 200 460 244S740 190 900 232S1100 210 1200 240" c="#dcd2f4" />
      <Hills line="310C220 264 420 276 620 304S960 264 1200 304" c="#cabdec" />
      <g fill="#b9a9e2">
        <ellipse cx={420} cy={336} rx={52} ry={13} />
        <ellipse cx={690} cy={378} rx={74} ry={16} />
        <ellipse cx={260} cy={376} rx={60} ry={14} />
        <ellipse cx={940} cy={340} rx={58} ry={14} />
        <ellipse cx={560} cy={318} rx={26} ry={7} />
      </g>
      <Put x={786} y={338} s={1.1} does="w-hop">
        <path d="M-22-10q-20 4-24 26l26-8ZM22-10q20 4 24 26l-26-8Z" fill="#f2808f" />
        <path d="M0-120q34 34 24 112h-48Q-34-86 0-120Z" fill="#fff" />
        <path d="M0-120q15 14 21 34h-42Q-15-106 0-120Z" fill="#f2808f" />
        <circle cx={0} cy={-56} r={12} fill="#9fd4f5" stroke="#8a93c9" strokeWidth={5} />
        <path d="M-12-8h24l-4 10h-16Z" fill="#8a93c9" />
      </Put>
      <Put x={690} y={376}>
        <clipPath id="w-crater">
          <path d="M-90-120H90V0Q0 22-90 0Z" />
        </clipPath>
        <g clipPath="url(#w-crater)">
          <g className="w-peek">
            <path d="M-16-50l-8-22M16-50l8-22" stroke="#7cc98a" strokeWidth={5} strokeLinecap="round" />
            <circle cx={-25} cy={-75} r={6} fill="#ffd166" />
            <circle cx={25} cy={-75} r={6} fill="#ffd166" />
            <path d="M-34 24v-46a34 34 0 0 1 68 0v46Z" fill="#8fdc9c" />
            <circle cx={-12} cy={-28} r={9} fill="#fff" />
            <circle cx={12} cy={-28} r={9} fill="#fff" />
            <circle cx={-11} cy={-27} r={4.5} fill="#3a3560" />
            <circle cx={13} cy={-27} r={4.5} fill="#3a3560" />
            <path d="M-9-11q9 9 18 0" stroke="#3a3560" strokeWidth={3.4} fill="none" strokeLinecap="round" />
          </g>
        </g>
      </Put>
      <Put x={470} y={384}>
        <path d="M0 2v-92" stroke="#8a93c9" strokeWidth={5} strokeLinecap="round" />
        <path className="w-flutter" d="M2-90h48l-12 15 12 15H2Z" fill="#ffd166" />
      </Put>
    </>
  ),
}

/** Feed Munch: the kitchen. */
export const kitchen: Place = {
  sky: '#eaf7ee',
  top: (
    <>
      <Window x={452} y={142} w={120} h={104} />
      <path d="M380 30q30 30 34 112h-34ZM524 30q-30 30-34 112h34Z" fill="#ffc9b8" />
      <rect x={374} y={22} width={156} height={12} rx={6} fill="#cf9d6c" />
      <Shelf x={732} y={76} w={176}>
        <g>
          {['#ffb3a7', '#ffe08a', '#a9dca0', '#b8d8fb'].map((c, i) => (
            <g key={c} transform={`translate(${-60 + i * 38} 0)`}>
              <rect x={-14} y={-38} width={28} height={38} rx={6} fill="#fff" stroke="#d7e6dc" strokeWidth={2} />
              <rect x={-11} y={-25} width={22} height={22} rx={4} fill={c} />
              <rect x={-12} y={-46} width={24} height={9} rx={3} fill="#e29a86" />
            </g>
          ))}
        </g>
      </Shelf>
      <Put x={732} y={112}>
        <path d="M-70-14v44M-24-14v40M22-14v46M66-14v40" stroke="#b98b5e" strokeWidth={3} />
        <path
          d="M-82 30h24q0 26-12 26t-12-26ZM-36 26h24v8q0 18-12 18t-12-18ZM10 32h24q0 24-12 24T10 32ZM54 26h24v10q0 16-12 16t-12-16Z"
          fill="#a8bccb"
        />
      </Put>
    </>
  ),
  ground: (
    <>
      <Wall c="#eaf7ee" upTo={300} />
      <path
        d={
          Array.from({ length: 9 }, (_, i) => `M0 ${254 - i * 46}H1200`).join('') +
          Array.from({ length: 25 }, (_, i) => `M${i * 50} -130V300`).join('')
        }
        stroke="#d6ecdd"
        strokeWidth={3}
      />
      <rect x={0} y={226} width={1200} height={18} rx={4} fill="#d9a877" />
      <rect x={0} y={244} width={1200} height={76} fill="#9fd8c0" />
      <path d={Array.from({ length: 10 }, (_, i) => `M${i * 128 + 14} 254h100v58h-100Z`).join('')} fill="#8ccbb1" />
      <g fill="#fff">
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 128 + 52} y={262} width={24} height={6} rx={3} />
        ))}
      </g>
      <Put x={820} y={226}>
        <path d="M-36-46h72v34q0 14-16 14h-40q-16 0-16-14Z" fill="#f2808f" />
        <rect x={-42} y={-54} width={84} height={12} rx={5} fill="#e0697a" />
        <circle cx={0} cy={-60} r={6} fill="#ffd98a" />
        <path
          className="w-puff"
          d="M-12-74q-8-10 0-20t0-20M12-74q-8-10 0-20t0-20"
          stroke="#fff"
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />
      </Put>
      <Friend is="banana" x={392} y={226} size={44} />
      <Friend is="apple" x={430} y={226} size={34} />
      <rect x={0} y={318} width={1200} height={100} fill="#fbe7cf" />
      <path
        d={Array.from(
          { length: 24 },
          (_, i) => `M${i * 50} ${i % 2 ? 318 : 352}h50v34h-50ZM${i * 50} ${i % 2 ? 386 : 420}h50v34h-50Z`,
        ).join('')}
        fill="#f6d8b8"
      />
    </>
  ),
}

/** School bag: a bedroom in the morning. */
export const bedroom: Place = {
  sky: '#e6f1ff',
  ground: (
    <>
      <Wall c="#e6f1ff" upTo={330} />
      <Stripes c="#d5e6fb" upTo={330} />
      <Window x={454} y={92} w={112} h={104} />
      <Shelf x={742} y={70} w={170}>
        <Books x={-70} />
        <Friend is="globe" x={26} y={1} size={42} />
        <Friend is="trophy" x={64} y={1} size={34} />
      </Shelf>
      <Put x={604} y={60}>
        <rect x={-34} y={-44} width={68} height={54} rx={4} fill="#fff" />
        <path d="M-20 0l14-20 10 12 8-8 12 16Z" fill="#a9dca0" />
        <circle cx={14} cy={-28} r={6} fill="#ffd166" />
      </Put>
      <Skirting y={324} />
      <Floor y={322} />
      <Put x={250} y={352}>
        <path d="M-120-96h16V6h-16ZM112-66h14V6h-14Z" fill="#b98b5e" />
        <rect x={-110} y={-44} width={228} height={38} rx={6} fill="#8ebcf0" />
        <path d="M-104-60h60a10 10 0 0 1 10 16v4h-70Z" fill="#fff" />
        <path d="M-40-48h156v40H-40Z" fill="#6fa4e6" />
      </Put>
      <Put x={950} y={346}>
        <path d="M-62-150h124V2H-62Z" fill="#f3d3a6" />
        <path d="M-54-142h50V-8h-50ZM4-142h50V-8H4Z" fill="#e9c08a" />
        <circle cx={-12} cy={-72} r={5} fill="#b98b5e" />
        <circle cx={12} cy={-72} r={5} fill="#b98b5e" />
      </Put>
      <Rug x={600} y={374} w={220} c="#ffd9c9" rim="#ffbfae" />
      <Friend is="teddy" x={440} y={378} size={66} does="w-hop" />
      <Friend is="ball" x={772} y={384} size={40} does="w-hop w-later" />
    </>
  ),
}

/** Robot talk: where robots are mended. */
export const workshop: Place = {
  sky: '#e8effa',
  ground: (
    <>
      <Wall c="#e8effa" upTo={330} />
      <g fill="#d3def0">
        {Array.from({ length: 150 }, (_, i) => (
          <circle key={i} cx={(i % 25) * 50 + 20} cy={210 - Math.floor(i / 25) * 50} r={4} />
        ))}
      </g>
      <Gear x={424} y={40} r={40} c="#ffcf7a" />
      <Gear x={489} y={84} r={26} c="#9fc6f5" back />
      <Gear x={776} y={30} r={34} c="#f5a8b8" />
      <Gear x={722} y={74} r={24} c="#a9dca0" back />
      <Gear x={210} y={80} r={44} c="#c9b5f2" />
      <Gear x={1010} y={70} r={48} c="#9fc6f5" back />
      <path d="M560 190v-52M600 190v-60M640 190v-46" stroke="#a7b6cf" strokeWidth={9} strokeLinecap="round" />
      <path d="M546 142a15 15 0 1 1 28 0l-8-12h-12ZM584 118h32v20h-32Z" fill="#8fa2c2" />
      <path d="M633 150h14l-3 34h-8Z" fill="#f2808f" />
      <rect x={0} y={262} width={1200} height={20} rx={4} fill="#d9a877" />
      <rect x={0} y={282} width={1200} height={50} fill="#c48f60" />
      <Put x={418} y={262}>
        <path d="M-46-44h92V2h-92Z" fill="#f2808f" />
        <path d="M-20-44v-14h40v14" stroke="#d1606f" strokeWidth={8} fill="none" />
        <rect x={-46} y={-26} width={92} height={7} fill="#d1606f" />
        <rect x={-9} y={-32} width={18} height={18} rx={3} fill="#ffd98a" />
      </Put>
      <Put x={790} y={262} does="w-hop">
        <rect x={-24} y={-44} width={48} height={40} rx={8} fill="#9fc6f5" />
        <rect x={-18} y={-76} width={36} height={28} rx={8} fill="#b7d6fa" />
        <path d="M0-76v-12" stroke="#7f99bd" strokeWidth={4} />
        <circle className="w-light" cx={0} cy={-92} r={5} fill="#ffcf5c" />
        <circle cx={-8} cy={-62} r={4} fill="#3f4f73" />
        <circle cx={8} cy={-62} r={4} fill="#3f4f73" />
        <path d="M-16-4v6M16-4v6" stroke="#7f99bd" strokeWidth={9} strokeLinecap="round" />
      </Put>
      <Floor y={330} c="#dfe3ee" line="#cbd2e2" />
    </>
  ),
}

/** Word wizard: the room at the top of the tower. */
export const tower: Place = {
  sky: '#e9e1f8',
  ground: (
    <>
      <Wall c="#e9e1f8" upTo={330} />
      <path
        d={Array.from({ length: 12 }, (_, row) =>
          Array.from({ length: 13 }, (_, i) => `M${i * 100 - (row % 2 ? 50 : 0)} ${292 - row * 42}h92v34h-92Z`).join(
            '',
          ),
        ).join('')}
        fill="#dfd4f3"
      />
      <Put x={600} y={104}>
        <path d="M-52 2v-92a52 52 0 0 1 104 0V2Z" fill="#5b5aa6" stroke="#fff" strokeWidth={9} />
        <path d="M12-106a24 24 0 1 0 18 36 20 20 0 0 1-18-36Z" fill="#ffe9a3" />
        <g fill="#fff">
          <circle className="w-twinkle" cx={-26} cy={-96} r={4} />
          <circle className="w-twinkle w-later" cx={-18} cy={-34} r={3.4} />
          <circle className="w-twinkle" cx={30} cy={-28} r={3.4} />
        </g>
        <path d="M0-142V2M-52-44H52" stroke="#fff" strokeWidth={5} />
      </Put>
      <Shelf x={440} y={64} w={150}>
        <g>
          <path d="M-46 0q-16-20 2-34v-14h16v14q18 14 2 34Z" fill="#a8e0b4" />
          <path d="M-4 0v-30l-5-18h22l-5 18V0Z" fill="#ffb3c7" />
          <circle cx={42} cy={-16} r={17} fill="#a9d2fb" />
          <rect x={36} y={-44} width={12} height={16} fill="#a9d2fb" />
        </g>
      </Shelf>
      <Shelf x={762} y={70} w={150}>
        <Books x={-64} tall={42} />
        <Friend is="crystalball" x={34} y={2} size={48} does="w-hop" />
      </Shelf>
      <Floor y={324} c="#cdbfe8" line="#b9a8db" />
      <Rug x={600} y={382} w={240} c="#f2c9dd" rim="#d99fc2" />
      <Put x={790} y={374} s={1.1}>
        <path
          className="w-puff"
          d="M-18-74a9 9 0 1 1 0.1 0M8-88a12 12 0 1 1 0.1 0M26-70a7 7 0 1 1 0.1 0"
          fill="#b6ecc0"
        />
        <ellipse cx={0} cy={-58} rx={44} ry={10} fill="#8ae09b" />
        <path d="M-48-58q48 18 96 0 8 62-48 62t-48-62Z" fill="#6f6a9c" />
        <path d="M-50-60q50 20 100 0v10q-50 20-100 0Z" fill="#847fb3" />
      </Put>
      <Friend is="owl" x={414} y={384} size={60} does="w-hop" />
    </>
  ),
}

/** Puzzles: the playroom. */
export const playroom: Place = {
  sky: '#fff3dc',
  ground: (
    <>
      <Wall c="#fff3dc" upTo={330} />
      <g fill="#ffe3b5">
        {Array.from({ length: 60 }, (_, i) => {
          const [x, y] = [(i % 12) * 100 + (Math.floor(i / 12) % 2 ? 60 : 10), 236 - Math.floor(i / 12) * 90]
          return i % 3 === 0 ? (
            <circle key={i} cx={x + 10} cy={y} r={12} />
          ) : i % 3 === 1 ? (
            <path key={i} d={`M${x} ${y + 12}l12-24 12 24Z`} />
          ) : (
            <rect key={i} x={x} y={y - 11} width={22} height={22} rx={3} />
          )
        })}
      </g>
      <Skirting y={324} />
      <Floor y={322} c="#f4d6ab" />
      <Rug x={600} y={378} w={250} c="#bfe3fb" rim="#97cdf2" />
      <Put x={420} y={360}>
        <rect x={-44} y={-36} width={38} height={38} rx={4} fill="#ff9f8f" />
        <rect x={-2} y={-36} width={38} height={38} rx={4} fill="#8ecbff" />
        <rect x={-24} y={-76} width={38} height={38} rx={4} fill="#ffd166" />
        <path d="M-28-78L-5-106L18-78Z" fill="#a9dca0" />
        <g fill="#fff" opacity={0.9}>
          <circle cx={-25} cy={-17} r={9} />
          <path d="M17-27l10 18H7Z" />
          <rect x={-13} y={-65} width={16} height={16} />
        </g>
      </Put>
      <Put x={792} y={360} s={1.05} does="w-rock">
        <path d="M-64-8q64 34 128 0" stroke="#d98a5b" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path
          d="M-34 2l6-44h52l8 44"
          stroke="#c48f60"
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M-40-38q0-30 30-30h28l8-34q6-12 20-8l24 10q8 8-2 16l-20 4-2 20q0 26-26 26h-34q-22 0-26-4Z"
          fill="#e9b184"
        />
        <path d="M24-102q-12 14-12 36" stroke="#a9653c" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M-40-46q-16 4-16 26" stroke="#a9653c" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M-16-68h30v14q-15 10-30 0Z" fill="#f2808f" />
        <circle cx={45} cy={-92} r={3.4} fill="#4a3526" />
      </Put>
      <Friend is="ball" x={650} y={392} size={44} does="w-hop" />
      <Friend is="car" x={520} y={394} size={50} does="w-roll" />
      <Friend is="teddy" x={250} y={366} size={70} does="w-hop" />
      <Friend is="drum" x={960} y={368} size={60} does="w-hop" />
    </>
  ),
}

/** Story time: a corner full of books. */
export const library: Place = {
  sky: '#f6ecff',
  ground: (
    <>
      <Wall c="#f6ecff" upTo={330} />
      {[150, 374, 826, 1050].map((x) => (
        <Put key={x} x={x} y={336}>
          <path d="M-92-300h184V2h-184Z" fill="#d6a779" />
          <path
            d="M-82-290h164v60h-164ZM-82-220h164v60h-164ZM-82-150h164v60h-164ZM-82-80h164v64h-164Z"
            fill="#f0cfa6"
          />
          <Books x={-76} y={-230} tall={46} />
          <Books x={8} y={-230} tall={50} />
          <Books x={-40} y={-160} tall={48} />
          <Books x={-76} y={-90} tall={50} />
          <Books x={4} y={-90} tall={44} />
          <Books x={-70} y={-16} tall={50} />
        </Put>
      ))}
      <Put x={600} y={60}>
        <path d="M0-900V-30" stroke="#b9a5cf" strokeWidth={4} />
        <path className="w-glow" d="M-44 4Q-40-36 0-36T44 4Z" fill="#ffe7a3" stroke="#f2c65e" strokeWidth={5} />
      </Put>
      <Floor y={334} c="#e9cfb0" line="#d6b48b" />
      <Rug x={600} y={380} w={230} c="#d9c6f5" rim="#bda2e8" />
      <Put x={508} y={384}>
        <path d="M-50 2q-10-36 14-44 36-10 72 0 24 8 14 44Z" fill="#ffb3a7" />
      </Put>
      <Friend is="teddy" x={508} y={364} size={60} does="w-hop" />
      <Friend is="cat" x={690} y={386} size={54} does="w-hop w-later" />
      <Put x={612} y={392}>
        <path
          d="M-34-12q18-10 34 0 16-10 34 0v12q-18-10-34 0-16-10-34 0Z"
          fill="#fff"
          stroke="#b28ae0"
          strokeWidth={3}
        />
      </Put>
    </>
  ),
}

/** Trace and write: the classroom. */
export const classroom: Place = {
  sky: '#e9f5ee',
  ground: (
    <>
      <Wall c="#e9f5ee" upTo={330} />
      <Put x={600} y={196}>
        <rect x={-170} y={-176} width={340} height={180} rx={8} fill="#d6a779" />
        <rect x={-158} y={-164} width={316} height={156} rx={4} fill="#5f9f83" />
        <path
          d="M-128-60l22-54 22 54M-120-78h28"
          stroke="#fff"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.9}
        />
        <path
          d="M-44-114v54M-44-114q26 2 22 14t-22 12q32 0 28 15t-28 13"
          stroke="#ffe08a"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.9}
        />
        <path
          d="M74-106q-32-20-38 20 2 38 38 24"
          stroke="#ffb3c7"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
          opacity={0.9}
        />
        <rect x={-60} y={-4} width={120} height={9} rx={3} fill="#c48f60" />
      </Put>
      <Skirting y={326} />
      <Floor y={324} />
      {[430, 770, 220, 980].map((x, i) => (
        <Put key={x} x={x} y={384}>
          <path d="M-46-44v46M46-44v46" stroke="#a97a52" strokeWidth={8} strokeLinecap="round" />
          <rect x={-60} y={-56} width={120} height={14} rx={4} fill="#e2b27e" />
          <Friend is={(['apple', 'notebook', 'crayon', 'pencil'] as const)[i]} x={-20} y={-54} size={36} />
          <Friend is={(['bear', 'rabbit', 'panda', 'fox'] as const)[i]} x={22} y={-54} size={46} does="w-hop" />
        </Put>
      ))}
    </>
  ),
}

/** Dragon dance: a courtyard with red pillars. */
export const temple: Place = {
  sky: 'linear-gradient(#ffe2c4, #fff0d6 50%, #fff3e0)',
  top: (
    <>
      <path d="M-20 0Q300 44 600 20T1220 0" stroke="#d9a441" strokeWidth={3} fill="none" />
      <Lantern x={440} y={28} s={0.9} />
      <Lantern x={580} y={22} s={1.1} c="#f58a5c" />
      <Lantern x={730} y={18} s={0.9} />
      <Lantern x={250} y={28} s={1.1} c="#f58a5c" />
      <Lantern x={920} y={12} s={1.1} />
      <Lantern x={90} y={16} s={0.9} />
      <Lantern x={1090} y={8} s={0.9} c="#f58a5c" />
    </>
  ),
  ground: (
    <>
      <Hills line="262C160 190 320 200 460 240S740 180 900 226S1100 200 1200 236" c="#f7dcc0" />
      <Put x={600} y={330}>
        <rect x={-236} y={-120} width={472} height={122} fill="#ffe9cf" />
        <path d="M-236-120h22V2h-22ZM-130-120h22V2h-22ZM108-120h22V2h-22ZM214-120h22V2h-22Z" fill="#e0685c" />
        <path d="M-300-106q48-6 70-52H230q22 46 70 52l-6 14q-50-8-76-14H-218q-26 6-76 14Z" fill="#4f9c86" />
        <path d="M-200-158q24-8 40-46H160q16 38 40 46Z" fill="#62b09a" />
        <rect x={-46} y={-92} width={92} height={94} fill="#c9574c" />
        <path d="M0-92V2" stroke="#ffd98a" strokeWidth={4} />
        <circle cx={-10} cy={-44} r={5} fill="#ffd98a" />
        <circle cx={10} cy={-44} r={5} fill="#ffd98a" />
      </Put>
      <rect x={0} y={328} width={1200} height={100} fill="#eed2b4" />
      <path
        d="M0 356H1200M0 390H1200M110 328v28M330 328v28M550 328v28M770 328v28M990 328v28M220 356v34M440 356v34M660 356v34M880 356v34"
        stroke="#dfbb96"
        strokeWidth={3}
      />
      <Friend is="panda" x={448} y={384} size={56} does="w-hop" />
      <Friend is="tiger" x={754} y={386} size={54} does="w-hop w-later" />
      <Put x={600} y={378} does="w-hop w-last">
        <ellipse cx={0} cy={-38} rx={34} ry={10} fill="#fff0d2" />
        <path d="M-34-38q-8 20 0 38 34 14 68 0 8-18 0-38-34 14-68 0Z" fill="#e0685c" />
        <g fill="#ffd98a">
          <circle cx={-22} cy={-20} r={3.4} />
          <circle cx={-8} cy={-16} r={3.4} />
          <circle cx={8} cy={-16} r={3.4} />
          <circle cx={22} cy={-20} r={3.4} />
        </g>
      </Put>
    </>
  ),
}

/** Angklung: a pendopo, the open hall of Java. */
export const pendopo: Place = {
  sky: 'linear-gradient(#dff1fb, #f3f8ef 48%, #fbf1de)',
  ground: (
    <>
      <Hills line="250C160 170 320 190 460 232S740 170 900 216S1100 190 1200 230" c="#d3e9c6" />
      <path d="M420 262L620 120L810 262Z" fill="#c9d8e6" />
      <path d="M594 138l26-18 24 18-12 8-12-6-14 8Z" fill="#fff" />
      <Hills line="276C300 250 800 262 1200 270" c="#bfe0ab" />
      <path d="M330 330V120M870 330V120M90 330V120M1110 330V120" stroke="#b47f4f" strokeWidth={26} />
      <path d="M312 330h36l4-20h-44ZM852 330h36l4-20h-44Z" fill="#96663c" />
      <path d="M318 126h24l16-22h-56ZM858 126h24l16-22h-56Z" fill="#96663c" />
      <rect x={0} y={82} width={1200} height={22} fill="#a9713f" />
      <Floor y={326} c="#e6bd8b" line="#d2a26c" />
      <Batik y={366} c="#9a5b3b" on="#f2cf94" />
      <Put x={452} y={336}>
        <path d="M-52-6h104v8H-52Z" fill="#a9713f" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} className="w-ring" transform={`translate(${-36 + i * 24} -6)`}>
            <rect x={-8} y={-64 + i * 8} width={7} height={62 - i * 8} rx={3} fill="#f0cf86" />
            <rect x={1} y={-46 + i * 6} width={7} height={44 - i * 6} rx={3} fill="#e6bd6a" />
          </g>
        ))}
        <path d="M-56-76h112" stroke="#a9713f" strokeWidth={7} strokeLinecap="round" />
        <path d="M-52-76v72M52-76v72" stroke="#a9713f" strokeWidth={6} />
      </Put>
      <Put x={760} y={344}>
        <path d="M-58 0h116v-16h-116Z" fill="#a9713f" />
        {[-36, 0, 36].map((x) => (
          <g key={x} className="w-hop">
            <path d={`M${x - 17}-16q-2-22 17-22t17 22Z`} fill="#eebc58" />
            <circle cx={x} cy={-40} r={5} fill="#d99a33" />
          </g>
        ))}
      </Put>
    </>
  ),
}

/** Fruit satay: the market in the evening. */
export const nightmarket: Place = {
  sky: 'linear-gradient(#ffdcc0, #ffeed2 50%, #fff4e2)',
  top: (
    <>
      <path d="M-20 4Q150 52 300 20T620 20T940 20T1220 4" stroke="#b9a08a" strokeWidth={3} fill="none" />
      {[60, 150, 245, 370, 460, 550, 690, 780, 865, 1010, 1100].map((x, i) => (
        <circle
          key={x}
          className={i % 2 ? 'w-twinkle' : 'w-twinkle w-later'}
          cx={x}
          cy={[28, 36, 32, 22, 27, 27, 22, 27, 27, 28, 26][i]}
          r={11}
          fill={['#ffd166', '#ff9f8f', '#8ecbff', '#a9dca0'][i % 4]}
        />
      ))}
    </>
  ),
  ground: (
    <>
      <Hills line="250C160 200 320 210 460 236S740 190 900 226S1100 200 1200 236" c="#f9dcb9" />
      {[
        [230, '#f2808f', 'pineapple'],
        [430, '#74c68c', 'mango'],
        [772, '#7db8ff', 'melon'],
        [980, '#f2a65a', 'strawberry'],
      ].map(([x, c, thing]) => (
        <Put key={x} x={Number(x)} y={334}>
          <path d="M-72-150v152M72-150v152" stroke="#b47f4f" strokeWidth={8} />
          <path
            d={`M-88-156H88l8 30q-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0-12 12-24 0Z`}
            fill={String(c)}
          />
          <rect x={-80} y={-54} width={160} height={56} rx={4} fill="#d6a779" />
          <rect x={-86} y={-62} width={172} height={12} rx={4} fill="#c48f60" />
          <Friend is={thing as 'mango'} x={-44} y={-60} size={44} />
          <Friend is={thing as 'mango'} x={0} y={-60} size={44} />
          <Friend is={thing as 'mango'} x={44} y={-60} size={44} />
        </Put>
      ))}
      <rect x={0} y={332} width={1200} height={100} fill="#ecd0ab" />
      <path d="M0 362H1200M140 332v30M360 332v30M580 332v30M800 332v30M1020 332v30" stroke="#dcb88c" strokeWidth={3} />
      <Put x={602} y={360}>
        <path d="M-40-34h80v30h-80Z" fill="#8b93a8" />
        <path d="M-30-4v8M30-4v8" stroke="#6d7488" strokeWidth={6} strokeLinecap="round" />
        <path className="w-glow" d="M-34-34q6-12 12 0 6-16 12 0 6-12 12 0 6-16 12 0 6-12 12 0Z" fill="#ffb347" />
        <path
          className="w-puff"
          d="M-12-52q-8-10 0-20t0-20M14-52q-8-10 0-20t0-20"
          stroke="#fff"
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />
      </Put>
      <Friend is="cat" x={690} y={386} size={48} does="w-hop" />
      <Flower x={520} y={384} c="#ffb3c7" />
    </>
  ),
}
