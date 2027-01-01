/** Dressing Up: what is worn on the feet. Each is the right one; the left one is its mirror image. */
import type { ReactNode } from 'react'
import type { ThingId } from './dressup'
import { Cut, Seam } from './DressInk'
import type { Inks } from './dressink'

/** What the sole of a shoe is made of. */
const SOLE = '#6b5a72'

const SHOES: Partial<Record<ThingId, (inks: Inks) => ReactNode>> = {
  boots: ({ a, b }) => (
    <>
      <Cut d="M3 248Q22 241 42 248L40 274C50 276 55 284 54 293Q54 301 46 301H11Q3 301 3 293Z" ink={a} />
      <path d="M3 294H54Q54 302 46 302H11Q3 302 3 294Z" fill={SOLE} />
      <Cut d="M1 245Q22 237 44 245L43 257Q22 250 2 257Z" ink={b} />
      <path d="M11 264V282" stroke="#fff" strokeWidth={4.6} strokeLinecap="round" opacity={0.5} />
    </>
  ),
  sandals: ({ a, b }) => (
    <>
      <path d="M3 294H50Q51 303 42 303H12Q2 303 3 294Z" fill={SOLE} />
      <Cut
        d="M5 291C13 278 25 273 33 274C43 277 48 285 49 294L39 294C37 287 32 284 26 285C19 286 15 290 13 294H4Z"
        ink={a}
      />
      <Cut d="M8 262Q22 269 37 262L37 271Q22 278 8 271Z" ink={a} />
      <g transform="translate(29 281)" data-part="b">
        {[0, 72, 144, 216, 288].map((turn) => (
          <ellipse key={turn} cx={0} cy={-5} rx={3.6} ry={4.6} fill={b.main} transform={`rotate(${turn})`} />
        ))}
        <circle r={2.9} fill={b.deep} />
      </g>
    </>
  ),
  trainers: ({ a, b }) => (
    <>
      <Cut d="M5 264Q22 256 39 264L40 273C51 276 56 284 55 295H4C3 284 4 274 5 264Z" ink={a} />
      <Cut d="M39 281C48 281 55 286 55 295H34C34 289 36 284 39 281Z" ink={b} light="none" />
      <path d="M3 292H56Q57 303 48 303H11Q2 303 3 292Z" fill="#fff" />
      <path d="M3 297.500H56" stroke={b.main} strokeWidth={2.4} data-part="b" />
      <path
        d="M17 268l14 3M16 275l16 2M16 282l17 1M31 267l-14 5M33 274l-17 4"
        stroke={b.main}
        strokeWidth={2.5}
        strokeLinecap="round"
        data-part="b"
      />
      <Cut d="M4 261Q22 253 40 261L40 267Q22 260 4 267Z" ink={b} />
    </>
  ),
  ballet: ({ a, b }) => (
    <>
      <path
        d="M9 242L36 257M36 242L9 257M9 257L36 272M36 257L9 272"
        stroke={b.main}
        strokeWidth={4}
        strokeLinecap="round"
        data-part="b"
      />
      <Cut
        d="M4 289C4 278 10 276 15 281Q26 292 38 281C48 281 52 289 50 296Q47 302 38 302H13Q4 301 4 289Z"
        ink={a}
        light="ball"
      />
      <Cut
        d="M27 289C22 284 15 284 15 289C15 294 22 294 27 291C32 294 39 294 39 289C39 284 32 284 27 289Z"
        ink={b}
        light="none"
      />
      <circle cx={27} cy={290} r={2.4} fill={b.deep} data-part="b" />
    </>
  ),
  socks: ({ a, b }) => (
    <>
      <Cut d="M6 254Q22 248 38 254L37 274C48 276 53 284 52 292Q51 301 43 301H13Q4 301 4 292Z" ink={a} />
      <Cut d="M41 277C50 279 53 286 52 292Q51 301 43 301H38C33 293 35 283 41 277Z" ink={b} light="none" />
      <Cut d="M3 248Q22 241 41 248L40 262Q22 255 4 262Z" ink={b} />
      <Seam d="M10 250v8M17 248v9M24 248v8M31 249v8" ink={b} wide={1.8} />
    </>
  ),
  slippers: ({ a, b }) => (
    <>
      {/* Bunnies, with ears. */}
      <Cut d="M19 276C10 262 10 250 17 249C25 249 27 262 26 275Z" ink={a} light="none" />
      <Cut d="M31 275C32 261 39 250 46 253C52 257 46 269 38 278Z" ink={a} light="none" />
      <path
        d="M20 271C15 263 15 255 18 254C22 255 23 264 23 271ZM34 272C36 264 41 257 44 258C47 260 42 268 37 274Z"
        fill={b.main}
        data-part="b"
      />
      <Cut d="M3 290C3 277 14 270 29 270C45 270 55 279 55 290Q55 302 44 302H13Q3 302 3 290Z" ink={a} light="ball" />
      <path d="M4 295H54Q52 302.500 44 302.500H13Q5 302.500 4 295Z" fill={b.main} data-part="b" />
      <circle cx={20} cy={284} r={2.5} fill="#33283f" />
      <circle cx={38} cy={284} r={2.5} fill="#33283f" />
      <path d="M26 287.500h6l-3 3.400z" fill={b.deep} />
    </>
  ),
  flippers: ({ a, b }) => (
    <>
      <Cut d="M7 276Q22 268 37 275L68 293Q74 304 64 304H8Q-1 304 1 296Z" ink={a} />
      <Seam d="M18 282L24 301M28 282L42 301M36 281L58 300" ink={b} wide={3} opacity={0.75} />
      <Cut d="M5 280C6 271 14 268 22 268C31 268 38 272 39 281Q22 290 5 280Z" ink={b} />
    </>
  ),
}

export const Shoe = ({ id, inks }: { id: ThingId; inks: Inks }) => SHOES[id]?.(inks)
