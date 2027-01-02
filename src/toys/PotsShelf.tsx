/** Her shelves, with everything she has made on them and something in every pot. */
import { useEffect, useRef } from 'react'
import { drawPot, drawShadow, filling, makeSkin, paintSkin, type Pictures } from './potpaint'
import { PotIcon } from './PotsArt'
import { shelfRoom } from './potroom'
import { kindOf, PLACES, type Kind, type Pot } from './pots'

const NAMES: Record<Kind, string> = { vase: 'A vase', bowl: 'A bowl', plate: 'A plate', cup: 'A cup', jar: 'A jar' }
/** The small pictures on the shelves, in dots. */
const SMALL = { w: 210, h: 240 }

export function PotPicture({ pot, pictures }: { pot: Pot; pictures: Pictures }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    const skin = makeSkin(512, 256)
    if (!ctx || !skin) return
    paintSkin(skin, pot, 'fired')
    ctx.clearRect(0, 0, SMALL.w, SMALL.h)
    const place = shelfRoom(SMALL.w, SMALL.h, pot)
    drawShadow(ctx, pot, place)
    drawPot(ctx, pot, skin, place, 0.1, 'fired', filling(pot, pictures, 1, 0))
  }, [pot, pictures])
  return <canvas ref={canvas} width={SMALL.w} height={SMALL.h} className="pots-picture" />
}

type Props = {
  pots: readonly Pot[]
  pictures: Pictures
  /** Something is on the wheel already. */
  going: boolean
  onTake: (n: number) => void
  onWheel: () => void
}

export function PotsShelf({ pots, pictures, going, onTake, onWheel }: Props) {
  return (
    <main className="pots-shelves">
      {Array.from({ length: PLACES }, (_, n) => (
        <div key={n} className="pots-place">
          {n < pots.length ? (
            <button className="pots-pot" onClick={() => onTake(n)} aria-label={NAMES[kindOf(pots[n])]}>
              <PotPicture pot={pots[n]} pictures={pictures} />
            </button>
          ) : (
            n === pots.length && (
              <button
                className="pots-new"
                onClick={onWheel}
                aria-label={going ? 'Back to the wheel' : 'Make a new pot'}
              >
                <PotIcon name={going ? 'shape' : 'clay'} />
              </button>
            )
          )}
        </div>
      ))}
    </main>
  )
}
