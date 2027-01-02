/** The washing line, with every cloth she has made. */
import { useEffect, useRef } from 'react'
import { PLACES, type Cloth } from './batik'
import { BatikIcon } from './BatikArt'
import { compose, makeLoom, replay, spread } from './batikpaint'

const SMALL = { w: 240, h: 270, piece: 92 }

function Hanging({ cloth }: { cloth: Cloth }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    const loom = makeLoom()
    if (!ctx || !loom) return
    replay(loom, cloth, true)
    spread(ctx, compose(loom, cloth.way), SMALL.w, SMALL.h, SMALL.piece)
  }, [cloth])
  return <canvas ref={canvas} width={SMALL.w} height={SMALL.h} />
}

type Props = {
  cloths: readonly Cloth[]
  /** There is wax or dye on the one in the workshop. */
  going: boolean
  onTake: (n: number) => void
  onWork: () => void
}

export function BatikLine({ cloths, going, onTake, onWork }: Props) {
  return (
    <div className="batik-lines">
      {Array.from({ length: PLACES }, (_, n) => (
        <div key={n} className="batik-place">
          {n < cloths.length ? (
            <button className="batik-hung" onClick={() => onTake(n)} aria-label={`Cloth number ${n + 1}`}>
              <Hanging cloth={cloths[n]} />
            </button>
          ) : (
            n === cloths.length && (
              <button className="batik-new" onClick={onWork} aria-label={going ? 'Back to the cloth' : 'A new cloth'}>
                <BatikIcon name="cloth" />
              </button>
            )
          )}
        </div>
      ))}
    </div>
  )
}
