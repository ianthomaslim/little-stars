/** The big pictures the ladybird walks about on. Where their parts are stands in `data/camp.ts`. */
import type { FigureId } from '../../data/camp'

const SKIN = '#e9b98f'
const SKIN_DEEP = '#d79f72'
const HAIR = '#4a2e22'
const INK = '#2b2a4c'

/** Her face, from near: with a hand beside it. */
function Face() {
  return (
    <>
      <path d="M128 250H184V296H128Z" fill={SKIN_DEEP} />
      <path d="M36 340Q48 290 126 286Q156 306 186 286Q264 290 276 340V900H36Z" fill="#ffcf4a" />
      <path d="M126 286Q156 306 186 286" stroke="#eda92a" strokeWidth={7} fill="none" />
      <path
        d="M52 176C34 60 96 18 156 20C222 22 276 66 262 176C276 214 268 250 258 262L234 210L156 60L78 210L56 262C44 246 40 212 52 176Z"
        fill={HAIR}
      />
      <g fill={SKIN} stroke={SKIN_DEEP} strokeWidth={4}>
        <ellipse cx={46} cy={158} rx={20} ry={27} />
        <ellipse cx={266} cy={158} rx={20} ry={27} />
      </g>
      <path
        d="M40 148Q50 158 42 170M272 148Q262 158 270 170"
        stroke={SKIN_DEEP}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx={156} cy={164} rx={104} ry={106} fill={SKIN} />
      <path
        d="M54 140C60 72 104 40 156 42C210 42 252 74 258 140C236 128 214 104 204 82C178 96 112 66 54 140Z"
        fill={HAIR}
      />
      <g fill="#f29c8d" opacity={0.55}>
        <ellipse cx={92} cy={188} rx={18} ry={12} />
        <ellipse cx={220} cy={188} rx={18} ry={12} />
      </g>
      <g className="camp-eyes">
        <ellipse cx={112} cy={140} rx={19} ry={22} fill="#fff" />
        <ellipse cx={200} cy={140} rx={19} ry={22} fill="#fff" />
        <circle cx={114} cy={142} r={13.5} fill="#7a4a2b" />
        <circle cx={198} cy={142} r={13.5} fill="#7a4a2b" />
        <circle cx={114} cy={142} r={8} fill={INK} />
        <circle cx={198} cy={142} r={8} fill={INK} />
        <circle cx={118} cy={137} r={4} fill="#fff" />
        <circle cx={202} cy={137} r={4} fill="#fff" />
      </g>
      <path
        d="M93 111Q111 101 130 107M182 107Q201 101 219 111"
        stroke={HAIR}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M150 164Q142 184 156 187Q170 184 162 164"
        stroke={SKIN_DEEP}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M112 212Q156 226 200 212Q196 258 156 259Q116 258 112 212Z" fill="#8c2f3a" />
      <path d="M116 214Q156 227 196 214L194 222Q156 234 118 222Z" fill="#fff" />
      <path d="M128 246Q134 228 156 231Q178 228 184 246Q172 259 156 259Q140 259 128 246Z" fill="#f2788a" />
      <path d="M156 236V250" stroke="#d65b70" strokeWidth={3} strokeLinecap="round" />
      {/* the hand */}
      <g stroke={SKIN_DEEP} strokeWidth={3} fill={SKIN} strokeLinejoin="round">
        <path d="M262 320L260 286C246 276 236 262 240 254C246 248 256 258 262 264L256 234C256 224 268 224 270 234L274 254L276 228C278 218 290 220 290 230L288 256L296 236C302 228 312 234 308 244L300 270C302 288 296 298 292 306L294 320Z" />
      </g>
    </>
  )
}

function Child() {
  return (
    <>
      <ellipse cx={160} cy={343} rx={92} ry={7} fill="rgba(40, 70, 30, 0.25)" />
      <g fill={HAIR}>
        <path d="M108 78C86 70 74 92 82 116C88 128 102 122 104 110Z" />
        <path d="M212 78C234 70 246 92 238 116C232 128 218 122 216 110Z" />
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={SKIN}>
        <path d="M134 232L128 276L126 326M186 232L192 276L194 326" strokeWidth={25} />
        <path d="M122 160L62 184L44 128" strokeWidth={21} />
        <path d="M198 160L258 196L288 246" strokeWidth={21} />
        {/* fingers */}
        <path d="M42 120L24 104M40 116L34 90M44 114L50 88M50 122L64 104" strokeWidth={9} />
        <path d="M290 252L312 254M290 256L306 272M288 258L292 280M284 256L274 272" strokeWidth={9} />
      </g>
      <g fill="none" stroke={SKIN_DEEP} strokeWidth={3} strokeLinecap="round">
        <path d="M118 272Q127 281 137 274M183 274Q193 281 202 272M56 190Q66 194 70 184" />
      </g>
      <rect x={147} y={116} width={26} height={34} rx={10} fill={SKIN_DEEP} />
      <path d="M116 222H204L210 262H170L160 244L150 262H110Z" fill="#3f7fd1" />
      <path
        d="M140 142Q160 156 180 142L206 148L232 168L218 190L202 182V234H118V182L102 190L88 168L114 148Z"
        fill="#ffcf4a"
      />
      <path d="M140 142Q160 156 180 142" stroke="#eda92a" strokeWidth={5} fill="none" />
      <path d="M118 176H202M118 200H202M118 222H202" stroke="#f59a3c" strokeWidth={7} />
      <g fill="#e5484d">
        <path d="M106 346Q100 330 118 328H138V346Z" />
        <path d="M214 346Q220 330 202 328H182V346Z" />
      </g>
      <g fill="#fff">
        <rect x={104} y={341} width={36} height={6} rx={3} />
        <rect x={180} y={341} width={36} height={6} rx={3} />
      </g>
      <circle cx={160} cy={76} r={57} fill={SKIN} />
      <path
        d="M102 78C98 36 126 14 160 14C196 14 222 38 218 78C212 62 202 48 192 30C176 30 140 28 128 30C120 50 110 62 102 78Z"
        fill={HAIR}
      />
      <g fill="#e5484d">
        <circle cx={103} cy={80} r={8} />
        <circle cx={217} cy={80} r={8} />
      </g>
      <g className="camp-eyes" fill={INK}>
        <ellipse cx={138} cy={76} rx={6.5} ry={8} />
        <ellipse cx={182} cy={76} rx={6.5} ry={8} />
      </g>
      <g fill="#f29c8d" opacity={0.6}>
        <ellipse cx={122} cy={96} rx={10} ry={7} />
        <ellipse cx={198} cy={96} rx={10} ry={7} />
      </g>
      <path d="M145 98Q160 114 175 98Z" fill="#8c2f3a" stroke="#8c2f3a" strokeWidth={3} strokeLinejoin="round" />
      <path d="M156 86Q160 90 164 86" stroke={SKIN_DEEP} strokeWidth={4} strokeLinecap="round" fill="none" />
    </>
  )
}

function Plant() {
  return (
    <>
      {/* The ground goes on to both sides of the picture, and below it. */}
      <path d="M-900 250H0Q80 238 160 248T320 246H1200V900H-900Z" fill="#9a6236" />
      <path d="M-900 250H0Q80 238 160 248T320 246H1200V258H320Q240 262 160 260T0 264H-900Z" fill="#6fbf4e" />
      <g fill="#7f4d27">
        <ellipse cx={48} cy={300} rx={12} ry={7} />
        <ellipse cx={270} cy={286} rx={10} ry={6} />
        <ellipse cx={250} cy={324} rx={14} ry={7} />
      </g>
      <path d="M54 322q8 -12 16 0t16 0" stroke="#e88fa0" strokeWidth={7} strokeLinecap="round" fill="none" />
      <g stroke="#f3e0bd" fill="none" strokeLinecap="round">
        <path d="M160 254V332" strokeWidth={8} />
        <path
          d="M160 270Q132 280 118 306M160 274Q190 282 206 308M160 292Q142 304 138 328M160 296Q180 306 184 328"
          strokeWidth={5}
        />
        <path d="M134 282Q122 282 108 290M190 284Q204 284 216 292" strokeWidth={3.4} />
      </g>
      <path d="M160 92V262" stroke="#4f9d3c" strokeWidth={13} strokeLinecap="round" />
      <path d="M161 176C178 128 224 120 262 130C250 168 212 190 161 176Z" fill="#63b84c" />
      <path d="M161 176Q206 154 250 136" stroke="#3f8a33" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M159 206C142 158 98 150 60 160C72 198 110 220 159 206Z" fill="#63b84c" />
      <path d="M159 206Q114 184 72 166" stroke="#3f8a33" strokeWidth={4} fill="none" strokeLinecap="round" />
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse
          key={i}
          cx={160}
          cy={24}
          rx={11}
          ry={22}
          fill={i % 2 ? '#ffb41f' : '#ffd23d'}
          transform={`rotate(${i * 22.5} 160 62)`}
        />
      ))}
      <circle cx={160} cy={62} r={27} fill="#7c4a22" />
      <g fill="#a3693a">
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <circle key={turn} cx={160} cy={47} r={3.6} transform={`rotate(${turn} 160 62)`} />
        ))}
        <circle cx={160} cy={62} r={3.6} />
      </g>
    </>
  )
}

function Bird() {
  return (
    <>
      <path
        d="M-900 250Q-400 300 0 274Q120 258 340 282Q700 306 1200 250V274Q700 326 340 300Q120 278 0 292Q-400 322 -900 282Z"
        fill="#8a5a33"
      />
      <path d="M246 276C262 246 300 244 316 252C306 276 276 286 246 276Z" fill="#6cbf52" />
      <path d="M236 172L322 138Q334 168 322 200Z" fill="#2f7fc2" />
      <path d="M252 168L324 156M252 176L326 180" stroke="#215f95" strokeWidth={4} strokeLinecap="round" />
      <g stroke="#e88a2a" strokeWidth={8} strokeLinecap="round" fill="none">
        <path d="M142 214V262M176 218V262" />
        <path
          d="M142 262L126 272M142 262V276M142 262L158 272M176 262L160 272M176 262V276M176 262L192 272"
          strokeWidth={6}
        />
      </g>
      <ellipse cx={164} cy={162} rx={92} ry={66} fill="#4da3e8" />
      <path d="M92 176Q116 230 176 226Q128 206 120 150Z" fill="#fff3d9" />
      <circle cx={98} cy={110} r={49} fill="#4da3e8" />
      <path d="M58 92L16 114L58 130Q66 110 58 92Z" fill="#ffab38" />
      <path d="M20 115H58" stroke="#d98415" strokeWidth={4} strokeLinecap="round" />
      <g className="camp-eyes">
        <circle cx={86} cy={100} r={12} fill="#fff" />
        <circle cx={83} cy={101} r={7} fill={INK} />
      </g>
      <ellipse cx={100} cy={126} rx={10} ry={7} fill="#f2788a" opacity={0.5} />
      <g className="camp-wing">
        <path d="M128 140C160 118 230 132 262 176C236 206 172 208 142 186C128 174 122 156 128 140Z" fill="#2f7fc2" />
        <path
          d="M160 190Q196 184 218 160M184 198Q220 192 240 170"
          stroke="#215f95"
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </>
  )
}

function Fish() {
  return (
    <>
      <g stroke="#7cc79a" strokeWidth={9} strokeLinecap="round" fill="none">
        <path d="M30 280Q16 250 32 222M322 280Q338 254 322 226" />
      </g>
      <path d="M130 84C148 34 226 26 262 58C252 74 246 84 240 96Z" fill="#f2793a" />
      <path d="M168 82L178 46M196 80L208 42M222 84L236 52" stroke="#cf5b20" strokeWidth={4} strokeLinecap="round" />
      <g className="camp-tail">
        <path d="M282 146C304 126 324 92 350 82C340 124 340 164 350 206C324 196 304 166 282 146Z" fill="#f2793a" />
        <path d="M304 146H338M306 138L340 108M306 154L340 182" stroke="#cf5b20" strokeWidth={4} strokeLinecap="round" />
      </g>
      <path
        d="M22 148C60 74 130 62 190 72C244 80 284 116 300 146C284 178 244 214 190 220C130 228 60 218 22 148Z"
        fill="#ffa63d"
      />
      <path d="M40 166C80 214 140 226 190 220C232 214 264 192 284 170C220 196 110 200 40 166Z" fill="#ffd28a" />
      <g fill="none" stroke="#f08526" strokeWidth={4} strokeLinecap="round">
        {[0, 1, 2, 3].flatMap((col) =>
          [0, 1, 2].map((row) => (
            <path key={`${col} ${row}`} d={`M${172 + col * 28 + (row % 2) * 13} ${112 + row * 27}q14 12 0 25`} />
          )),
        )}
        <path d="M132 112Q112 148 132 184M116 118Q98 148 116 178" stroke="#d9601c" strokeWidth={6} />
      </g>
      <g className="camp-eyes">
        <circle cx={76} cy={128} r={15} fill="#fff" />
        <circle cx={72} cy={129} r={8} fill={INK} />
      </g>
      <path d="M26 156Q44 168 58 160" stroke="#b64f16" strokeWidth={5} strokeLinecap="round" fill="none" />
      <g fill="#fff" opacity={0.7}>
        <circle cx={22} cy={92} r={9} />
        <circle cx={38} cy={60} r={6} />
        <circle cx={20} cy={34} r={11} />
      </g>
    </>
  )
}

const DRAW: Record<FigureId, () => React.JSX.Element> = {
  face: Face,
  child: Child,
  plant: Plant,
  bird: Bird,
  fish: Fish,
}

export function FigureArt({ figure, box }: { figure: FigureId; box: readonly [number, number] }) {
  const Art = DRAW[figure]
  return (
    <svg viewBox={`0 0 ${box[0]} ${box[1]}`} className="camp-figure-art" aria-hidden="true">
      <Art />
    </svg>
  )
}
