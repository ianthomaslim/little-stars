/** The fourteen famous sights of Round the World, each on the line y = 200 of a picture 240 wide. */
import type { ReactNode } from 'react'
import type { PlaceId } from './globe'

const rows = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step)

/** A bell of stone, as they stand on Borobudur. */
const Stupa = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-11 0Q-12 -15 0 -19Q12 -15 11 0Z" fill="#a9a297" />
    <rect x={-13} y={-3} width={26} height={5} rx={2} fill="#857d72" />
    <path d="M-2.500 -18L0 -32L2.500 -18Z" fill="#857d72" />
    <path d="M-6 -5v-4M0 -5v-6M6 -5v-4M-3 -11v-2M3 -11v-2" stroke="#6b645a" strokeWidth={2.2} strokeLinecap="round" />
  </g>
)

const Acacia = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-4 0Q0 -40 -3 -62L-30 -92M-3 -62L8 -96M-1 -50L34 -88M3 0Q5 -30 1 -52"
      stroke="#7a4f2c"
      strokeWidth={7}
      fill="none"
      strokeLinecap="round"
    />
    <path d="M-62 -84Q-50 -112 -4 -112T66 -84Q40 -76 2 -80T-62 -84Z" fill="#6e9a3a" />
    <path d="M-44 -100Q-20 -118 8 -116T50 -100Q20 -104 -4 -102T-44 -100Z" fill="#8dba4f" />
  </g>
)

const Saguaro = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#4f9a52" strokeWidth={11} fill="none" strokeLinecap="round">
    <path d="M0 0V-48M0 -18H-15V-32M0 -24H15V-40" />
    <path d="M-2 -4V-44" stroke="#77bd72" strokeWidth={2.5} />
  </g>
)

/** The little arches of the tower of Pisa, floor by floor. */
const Arches = ({ y, from, to, count }: { y: number; from: number; to: number; count: number }) => (
  <path
    d={Array.from({ length: count }, (_, i) => {
      const w = (to - from) / count
      const x = from + i * w
      return `M${x + w * 0.18} ${y}v-9a${w * 0.32} ${w * 0.32} 0 0 1 ${w * 0.64} 0v9Z`
    }).join('')}
    fill="#a89a86"
  />
)

const ART: Record<PlaceId, ReactNode> = {
  indonesia: (
    <>
      <path d="M8 200V182H232V200ZM24 182V164H216V182ZM40 164V146H200V164Z" fill="#9a9287" />
      <path d="M8 182H232V187H8ZM24 164H216V169H24ZM40 146H200V151H40Z" fill="#c2bbae" />
      <path d="M62 146Q64 128 84 128H156Q176 128 178 146ZM86 128Q88 112 102 112H138Q152 112 154 128Z" fill="#aaa297" />
      <path d="M108 200V146H132V200Z" fill="#7d756a" />
      <path
        d={rows(150, 198, 6)
          .map((y) => `M108 ${y}H132`)
          .join('')}
        stroke="#b5ada0"
        strokeWidth={2}
      />
      <path d="M102 112Q100 80 120 74T138 112Z" fill="#b8b0a4" />
      <rect x={98} y={106} width={44} height={7} rx={3} fill="#857d72" />
      <path d="M114 78L120 42L126 78Z" fill="#857d72" />
      {[52, 76, 164, 188].map((x) => (
        <Stupa key={x} x={x} y={147} s={0.86} />
      ))}
      {[90, 150].map((x) => (
        <Stupa key={x} x={x} y={129} s={0.74} />
      ))}
      {[30, 210].map((x) => (
        <Stupa key={x} x={x} y={165} s={0.86} />
      ))}
    </>
  ),
  china: (
    <>
      <path d="M0 200L44 96L92 160L150 62L240 200Z" fill="#8fc07a" />
      <path d="M44 96L66 126L30 150ZM150 62L180 108L132 130L128 98Z" fill="#a9d492" />
      <path d="M-4 196Q34 128 48 104Q70 132 94 156Q124 112 150 74Q186 124 244 190V206H-4Z" fill="#6fa95f" />
      <path
        d="M2 186Q34 124 48 104Q70 132 94 156Q124 112 150 74Q186 124 240 184"
        fill="none"
        stroke="#b58f62"
        strokeWidth={21}
        strokeLinejoin="round"
      />
      <path
        d="M2 177Q34 115 48 95Q70 123 94 147Q124 103 150 65Q186 115 240 175"
        fill="none"
        stroke="#dcbb8c"
        strokeWidth={9}
        strokeDasharray="7 5"
      />
      {[
        [48, 104, 1],
        [150, 76, 1.15],
        [94, 158, 0.9],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-17 18V-24H17V18Z" fill="#c9a272" />
          <path d="M-20 -24V-33H-12V-28H-4V-33H4V-28H12V-33H20V-20H-20Z" fill="#dcbb8c" />
          <path d="M-7 -4V-10Q0 -17 7 -10V-4Z" fill="#6d5033" />
        </g>
      ))}
    </>
  ),
  japan: (
    <>
      <path d="M-6 200Q66 158 96 58Q120 44 144 58Q174 158 246 200Z" fill="#6f8fc9" />
      <path
        d="M96 58Q120 44 144 58Q150 80 159 104L146 94L136 112L122 92L108 112L98 94L82 104Q90 80 96 58Z"
        fill="#fff"
      />
      <path d="M-6 200Q20 186 42 170L60 200ZM246 200Q220 186 200 172L176 200Z" fill="#5d7bb5" />
      <g fill="#d8463c">
        <path d="M70 122Q120 132 170 122V134Q120 142 70 134Z" />
        <rect x={82} y={146} width={76} height={8} />
        <path d="M88 136H98L96 200H84ZM142 136H152L156 200H144Z" />
        <rect x={115} y={134} width={10} height={14} />
      </g>
      <path d="M68 118Q120 128 172 118V124Q120 134 68 124Z" fill="#3c3350" />
      <g fill="#f7b3cf">
        {[
          [14, 150, 17],
          [34, 138, 19],
          [52, 152, 14],
          [24, 164, 14],
          [214, 156, 16],
          [230, 144, 15],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path
        d="M30 200Q34 178 32 160M222 200Q219 184 222 166"
        stroke="#7a5138"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  india: (
    <>
      <rect x={10} y={184} width={220} height={16} fill="#e3dccb" />
      <path d="M92 96Q78 62 120 34Q162 62 148 96Z" fill="#fffaf0" />
      <path d="M118 36V18M120 18m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" stroke="#d5a23a" strokeWidth={4} fill="#d5a23a" />
      <rect x={90} y={92} width={60} height={12} fill="#ece3d0" />
      {[66, 174].map((x) => (
        <g key={x}>
          <path d={`M${x - 15} 104Q${x - 20} 86 ${x} 72Q${x + 20} 86 ${x + 15} 104Z`} fill="#fffaf0" />
          <path d={`M${x} 74V64`} stroke="#d5a23a" strokeWidth={3} />
        </g>
      ))}
      <rect x={42} y={104} width={156} height={80} fill="#fbf4e4" />
      <rect x={88} y={98} width={64} height={86} fill="#fffaf0" stroke="#e3d8c0" strokeWidth={2} />
      <path d="M102 184V140Q102 120 120 110Q138 120 138 140V184Z" fill="#cdbf9f" />
      <path d="M110 184V146Q110 134 120 128Q130 134 130 146V184Z" fill="#8a7d63" />
      {[54, 70, 156, 172].map((x) => (
        <path
          key={x}
          d={`M${x} 138V124Q${x} 117 ${x + 7} 112Q${x + 14} 117 ${x + 14} 124V138ZM${x} 176V160Q${x} 153 ${x + 7} 148Q${x + 14} 153 ${x + 14} 160V176Z`}
          fill="#cdbf9f"
        />
      ))}
      {[18, 222].map((x) => (
        <g key={x}>
          <path
            d={`M${x - 6} 184L${x - 4} 70H${x + 4}L${x + 6} 184Z`}
            fill="#fffaf0"
            stroke="#e3d8c0"
            strokeWidth={1.5}
          />
          <path
            d={`M${x - 9} 108H${x + 9}M${x - 8} 144H${x + 8}M${x - 8} 72H${x + 8}`}
            stroke="#d9cdb2"
            strokeWidth={4}
          />
          <path d={`M${x - 6} 70Q${x - 8} 58 ${x} 52Q${x + 8} 58 ${x + 6} 70Z`} fill="#fffaf0" />
        </g>
      ))}
    </>
  ),
  australia: (
    <>
      <rect x={0} y={176} width={240} height={24} fill="#4aa3d8" />
      <path
        d="M0 190q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0"
        stroke="#8fcdf0"
        strokeWidth={3}
        fill="none"
      />
      <path d="M14 178L26 156H214L228 178Z" fill="#d9a77c" />
      <path d="M26 156H214V162H23Z" fill="#b98258" />
      <g stroke="#cdd6df" strokeWidth={2} strokeLinejoin="round">
        <path d="M118 156Q112 96 62 62Q54 116 78 156Z" fill="#fff" />
        <path d="M90 156Q86 116 48 94Q42 130 58 156Z" fill="#f3f6fa" />
        <path d="M62 156Q60 132 34 118Q32 142 40 156Z" fill="#fff" />
        <path d="M124 156Q126 104 176 78Q184 124 162 156Z" fill="#fff" />
        <path d="M156 156Q158 124 196 106Q202 136 190 156Z" fill="#f3f6fa" />
      </g>
      <path
        d="M118 156Q110 112 70 80M90 156Q84 126 54 106M124 156Q132 116 168 92M156 156Q162 132 190 116"
        stroke="#dfe6ed"
        strokeWidth={2.5}
        fill="none"
      />
    </>
  ),
  egypt: (
    <>
      <circle cx={204} cy={46} r={22} fill="#ffd34e" />
      <path d="M130 200L186 98L240 200Z" fill="#dca548" />
      <path d="M186 98L240 200H204Z" fill="#bd8532" />
      <path d="M0 200L84 44L168 200Z" fill="#ecb956" />
      <path d="M84 44L168 200H112Z" fill="#cd953c" />
      <path
        d={rows(70, 190, 15)
          .map((y) => {
            const half = ((y - 44) / 156) * 84
            return `M${84 - half} ${y}H${84 + half * 0.33}`
          })
          .join('')}
        stroke="#d39f42"
        strokeWidth={2.4}
      />
      <path
        d={rows(118, 190, 14)
          .map((y) => {
            const half = ((y - 98) / 102) * 55
            return `M${186 - half} ${y}H${186 + half * 0.33}`
          })
          .join('')}
        stroke="#c18d37"
        strokeWidth={2.2}
      />
      <path d="M74 200V186Q84 176 94 186V200Z" fill="#7c5a24" />
    </>
  ),
  kenya: (
    <>
      <circle cx={168} cy={116} r={38} fill="#ff8f4a" />
      <path d="M0 176Q60 158 124 170T240 160V200H0Z" fill="#dcb95c" />
      <path d="M0 200L76 128Q92 118 108 128L190 200Z" fill="#a78fb5" opacity={0.55} />
      <path d="M68 136L76 128Q92 118 108 128L118 138L106 134L98 142L88 132L80 142Z" fill="#fff" opacity={0.8} />
      <Acacia x={72} y={200} s={1.32} />
      <Acacia x={190} y={196} s={0.74} />
      <path
        d="M8 200l4 -16l4 16M26 200l3 -12l4 12M128 200l4 -15l4 15M146 200l3 -11l4 11M222 200l4 -14l4 14"
        stroke="#a88a35"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  italy: (
    <>
      <path d="M0 200V150Q20 128 44 150V200ZM192 200V156Q212 134 240 156V200Z" fill="#5c9a58" />
      <path d="M30 200V176H58V200ZM178 200V170H214V200Z" fill="#e2a879" />
      <path d="M26 178L44 164L62 178ZM173 172L196 154L219 172Z" fill="#c2603a" />
      <g transform="rotate(6 120 200)">
        <rect x={84} y={66} width={72} height={134} fill="#f5eddd" />
        <rect x={94} y={42} width={52} height={24} fill="#fdf8ec" />
        {[200, 177, 155, 133, 111, 89].map((y) => (
          <Arches key={y} y={y - 3} from={84} to={156} count={6} />
        ))}
        <Arches y={63} from={94} to={146} count={4} />
        <path
          d="M80 200H160M80 177H160M80 155H160M80 133H160M80 111H160M80 89H160M80 67H160M91 42H149"
          stroke="#dccfb6"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path d="M120 42V24" stroke="#8c7b62" strokeWidth={3} />
        <path d="M120 24h18v4h-18z" fill="#3a9a55" />
        <path d="M120 28h18v4h-18z" fill="#fff" />
        <path d="M120 32h18v4h-18z" fill="#d8463c" />
      </g>
    </>
  ),
  france: (
    <>
      <g fill="none" stroke="#8d6a52" strokeLinejoin="round">
        <path
          d="M58 200Q98 164 108 100L117 22H123L132 100Q142 164 182 200H156Q146 166 120 166T84 200Z"
          fill="#a98268"
          strokeWidth={3}
        />
        <path
          d="M72 178L96 162M84 190L110 140M168 178L144 162M156 190L130 140M104 128L132 114M136 128L108 114M109 96L128 84M131 96L112 84M113 68L126 58M127 68L114 58"
          strokeWidth={3}
        />
      </g>
      <rect x={82} y={146} width={76} height={9} rx={2} fill="#7c5a45" />
      <rect x={101} y={102} width={38} height={7} rx={2} fill="#7c5a45" />
      <rect x={112} y={34} width={16} height={6} rx={2} fill="#7c5a45" />
      <path d="M120 24V6" stroke="#7c5a45" strokeWidth={4} strokeLinecap="round" />
      <g className="globe-lights" fill="#fff3a0">
        {[
          [120, 12],
          [117, 48],
          [124, 62],
          [115, 76],
          [127, 92],
          [110, 106],
          [131, 118],
          [106, 134],
          [122, 128],
          [137, 142],
          [96, 150],
          [120, 151],
          [146, 150],
          [92, 170],
          [150, 168],
          [78, 186],
          [164, 184],
          [70, 196],
          [172, 196],
        ].map(([x, y]) => (
          <path
            key={`${x}-${y}`}
            d={`M${x} ${y - 6}l1.800 4.200L${x + 6} ${y}l-4.200 1.800L${x} ${y + 6}l-1.800 -4.200L${x - 6} ${y}l4.200 -1.800Z`}
          />
        ))}
      </g>
    </>
  ),
  britain: (
    <>
      <path d="M0 200V136H160V200Z" fill="#d8b77c" />
      <path
        d={rows(4, 150, 18)
          .map((x) => `M${x} 200V150Q${x + 5} 143 ${x + 10} 150V200Z`)
          .join('')}
        fill="#a98548"
      />
      <path
        d={rows(0, 154, 18)
          .map((x) => `M${x} 136V124L${x + 4} 114L${x + 8} 124V136Z`)
          .join('')}
        fill="#c9a567"
      />
      <rect x={150} y={62} width={50} height={138} fill="#e3c48b" />
      <path d="M158 200V112M175 200V112M192 200V112" stroke="#b8935a" strokeWidth={5} />
      <rect x={144} y={54} width={62} height={56} rx={3} fill="#cba868" />
      <circle cx={175} cy={82} r={23} fill="#fff" stroke="#7b5c2c" strokeWidth={4} />
      <path
        d={Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6
          return `M${175 + Math.sin(a) * 19} ${82 - Math.cos(a) * 19}L${175 + Math.sin(a) * 16} ${82 - Math.cos(a) * 16}`
        }).join('')}
        stroke="#3c3350"
        strokeWidth={2.4}
      />
      <path d="M175 82V67M175 82L185 88" stroke="#3c3350" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M148 54L158 30H192L202 54Z" fill="#5f7480" />
      <rect x={160} y={20} width={30} height={12} fill="#cba868" />
      <path d="M160 20L175 -8L190 20Z" fill="#5f7480" />
      <circle cx={175} cy={-10} r={4} fill="#e8b93a" />
    </>
  ),
  brazil: (
    <>
      <path d="M0 200V178H240V200Z" fill="#3f9fd6" />
      <path d="M128 182Q134 92 168 52Q186 40 202 62Q226 104 236 182Z" fill="#8d8b86" />
      <path d="M168 52Q186 40 202 62Q216 88 224 120Q200 78 184 66T160 74Q164 60 168 52Z" fill="#a7a59f" />
      <path d="M116 184Q140 160 164 172T206 166T240 172V186H116Z" fill="#4e9b4a" />
      <path d="M-6 184Q8 116 38 108T92 184Z" fill="#5aa854" />
      <path d="M8 150Q20 118 38 114Q58 120 66 146Q40 128 8 150Z" fill="#7cc06d" />
      <path d="M44 106Q110 92 176 52" stroke="#4a4a55" strokeWidth={2.4} fill="none" />
      <g className="globe-cabin">
        <path d="M110 84V96" stroke="#4a4a55" strokeWidth={3} />
        <rect x={94} y={95} width={32} height={22} rx={7} fill="#f2c531" />
        <rect x={98} y={99} width={11} height={9} rx={2} fill="#dff3fd" />
        <rect x={112} y={99} width={11} height={9} rx={2} fill="#dff3fd" />
      </g>
      <rect x={34} y={98} width={18} height={12} rx={2} fill="#fff" />
      <path
        d="M0 192q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0"
        stroke="#8fcdf0"
        strokeWidth={3}
        fill="none"
      />
    </>
  ),
  usa: (
    <>
      <path d="M70 200L78 172H162L170 200Z" fill="#cdbb95" />
      <path d="M84 172L90 136H150L156 172Z" fill="#dccca8" />
      <rect x={80} y={166} width={80} height={8} fill="#b9a67e" />
      <rect x={96} y={148} width={48} height={12} fill="#b9a67e" />
      <path d="M100 136Q98 96 108 70H134Q146 100 142 136Z" fill="#7cc4ac" />
      <path
        d="M110 136Q108 104 116 78M122 136Q122 108 124 80M132 136Q134 108 130 82"
        stroke="#5aa58d"
        strokeWidth={3}
        fill="none"
      />
      <path d="M130 74L148 26L156 30L142 80Z" fill="#7cc4ac" />
      <path d="M144 26H162L158 14H148Z" fill="#5aa58d" />
      <path className="globe-flame" d="M146 14Q144 2 153 -10Q162 2 160 14Z" fill="#ffc83d" />
      <path d="M98 84L112 78L116 104L102 110Z" fill="#5aa58d" />
      <circle cx={120} cy={56} r={14} fill="#8dd0b9" />
      <path
        d="M104 52L96 40L107 44L104 30L114 40L120 25L126 40L136 30L133 44L144 40L136 52Q120 44 104 52Z"
        fill="#5aa58d"
      />
      <path d="M115 57h.1M125 57h.1" stroke="#2f6b58" strokeWidth={4} strokeLinecap="round" />
      <path d="M115 63Q120 67 125 63" stroke="#2f6b58" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  mexico: (
    <>
      {rows(0, 6, 1).map((i) => (
        <g key={i}>
          <rect
            x={18 + i * 12}
            y={180 - i * 17}
            width={204 - i * 24}
            height={20}
            fill={i % 2 ? '#d9c59a' : '#cdb787'}
          />
          <rect x={18 + i * 12} y={180 - i * 17} width={204 - i * 24} height={4} fill="#eadbb6" />
        </g>
      ))}
      <rect x={94} y={50} width={52} height={30} fill="#d9c59a" />
      <rect x={89} y={44} width={62} height={9} rx={2} fill="#eadbb6" />
      <path d="M113 80V60H127V80Z" fill="#6b5430" />
      <path d="M98 200L108 80H132L142 200Z" fill="#b9a06a" />
      <path
        d={rows(88, 196, 9)
          .map((y) => `M${108 - (y - 80) / 12} ${y}H${132 + (y - 80) / 12}`)
          .join('')}
        stroke="#e2d1a5"
        strokeWidth={2.6}
      />
      <Saguaro x={18} y={200} s={0.95} />
      <Saguaro x={224} y={200} s={0.8} />
    </>
  ),
  antarctica: (
    <>
      <path d="M0 200V150H240V200Z" fill="#3f8fc9" />
      <path d="M34 150L52 92L84 62L112 76L140 30L176 84L196 96L212 150Z" fill="#f4fbff" />
      <path d="M140 30L176 84L196 96L212 150H168L150 96L112 76Z" fill="#cfe6f5" />
      <path d="M52 92L84 62L90 112L64 150H34Z" fill="#e3f1fa" />
      <path d="M34 150H212L190 186L150 200H92L54 180Z" fill="#8ec5e8" />
      <path d="M100 150L112 200H150L168 150Z" fill="#a8d5f0" opacity={0.7} />
      <path
        d="M0 150q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"
        stroke="#d6effc"
        strokeWidth={4}
        fill="none"
      />
      <path d="M0 176L20 168L36 180L30 200H0ZM206 178L226 170L240 176V200H200Z" fill="#fff" />
    </>
  ),
}

export const SightArt = ({ id }: { id: PlaceId }) => (
  <svg viewBox="0 -14 240 214" className={`globe-sight-art is-${id}`} aria-hidden="true">
    {ART[id]}
  </svg>
)
