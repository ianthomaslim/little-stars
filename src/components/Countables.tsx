/**
 * Things to count. Tapping each one counts it aloud and pins a number on it,
 * which is how children learn to match one number to one thing.
 */
import { useState } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'

type Props = {
  item: EmojiId
  /** One group to count, or two groups to add together. */
  groups: number[]
  label: string
}

type Slot = { x: number; y: number }

/** Up to three in a row; four or more go in two rows. */
function groupCols(n: number): number {
  return n <= 3 ? n : Math.ceil(n / 2)
}

function layout(groups: number[]): { slots: Slot[]; plusAt: number[]; width: number; height: number } {
  const slots: Slot[] = []
  const plusAt: number[] = []
  const single = groups.length === 1
  let left = 0
  groups.forEach((n, g) => {
    // A single group may spread to five across; groups being added stay compact.
    const cols = single ? (n <= 5 ? n : Math.ceil(n / 2)) : groupCols(n)
    const rows = Math.ceil(n / cols)
    if (g > 0) {
      plusAt.push(left + 50)
      left += 100
    }
    for (let i = 0; i < n; i++) {
      // A single row sits in the middle of the two-row board.
      slots.push({ x: left + (i % cols) * 100, y: Math.floor(i / cols) * 100 + (rows === 1 ? 50 : 0) })
    }
    left += cols * 100
  })
  // Never let one or two things swell to fill the whole board.
  const width = Math.max(left, 300)
  const shift = (width - left) / 2
  return {
    slots: slots.map((s) => ({ x: s.x + shift, y: s.y })),
    plusAt: plusAt.map((x) => x + shift),
    width,
    height: 200,
  }
}

export function Countables({ item, groups, label }: Props) {
  const [counted, setCounted] = useState<number[]>([])
  const { slots, plusAt, width, height } = layout(groups)

  const count = (index: number) => {
    if (counted.includes(index)) return
    unlockAudio()
    sfx.pop()
    const next = [...counted, index]
    setCounted(next)
    void speak(NUMBER_WORDS[next.length] ?? String(next.length))
  }

  return (
    <svg className="countables" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={label}>
      {plusAt.map((x) => (
        <text key={x} className="countables-plus" x={x} y={100} textAnchor="middle" dominantBaseline="central">
          +
        </text>
      ))}
      {slots.map((slot, i) => {
        const order = counted.indexOf(i)
        return (
          <g
            key={i}
            className={`countable ${order >= 0 ? 'counted' : ''}`}
            style={{ animationDelay: `${i * 45}ms` }}
            onPointerDown={() => count(i)}
          >
            <rect x={slot.x} y={slot.y} width={100} height={100} fill="transparent" />
            <image href={emojiUrl(item)} x={slot.x + 9} y={slot.y + 9} width={82} height={82} />
            {order >= 0 && (
              <g className="count-badge">
                <circle cx={slot.x + 76} cy={slot.y + 24} r={19} />
                <text x={slot.x + 76} y={slot.y + 25} textAnchor="middle" dominantBaseline="central">
                  {order + 1}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
