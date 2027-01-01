/** What the things in and around a maze sound like, and where there is room for some of them. */
import type { EmojiId } from '../../data/emoji'
import { sfx } from '../../lib/sfx'

/** What is heard from the things around, and at the ends of the ways. Everything else just pops. */
const SOUNDS: Partial<Record<EmojiId, () => void>> = {
  hedgehog: sfx.snore,
  squirrel: sfx.snore,
  fox: sfx.snore,
  rabbit: sfx.snore,
  owl: sfx.hoot,
  frog: sfx.ribbit,
  butterfly: () => sfx.chime(10),
  snail: sfx.bubble,
  worm: sfx.giggle,
  mouse: () => sfx.squeak(1),
  ant: sfx.trot,
  mushroom: sfx.boing,
  gem: () => sfx.bell(7),
  teddy: sfx.boing,
  sock: sfx.fling,
  balloon: sfx.whoosh,
  duck: sfx.quack,
  snowman: () => sfx.bell(4),
  seal: sfx.toot,
  bird: sfx.tweet,
  kite: sfx.whoosh,
  raincloud: sfx.bubbles,
  rainbow: () => sfx.bell(9),
  cat: sfx.purr,
  taxi: sfx.beep,
  bus: sfx.beep,
  ball: sfx.boing,
  drum: sfx.drums,
  trumpet: sfx.toot,
  school: () => sfx.bell(5),
  airplane: sfx.zoom,
  helicopter: sfx.zoom,
  tree: sfx.rustle,
  pinetree: sfx.rustle,
  robot: sfx.beep,
  bicycle: sfx.ding,
}
export const soundOf = (id: EmojiId): void => (SOUNDS[id] ?? sfx.pop)()

export type Free = { /** The middle, and the size, in pixels of the stage. */ x: number; y: number; size: number }

export type Box = { left: number; top: number; right: number; bottom: number }

/** So small that a finger would hardly find it: then the place stays empty. */
const SMALL = 44
const BIG = 128

/** Places in the margins that are left over: the stage is so big, and the maze and the strip lie here in it. */
export function freePlaces(width: number, height: number, maze: Box, strip: Box | null): Free[] {
  const places: Free[] = []
  const column = (from: number, to: number) => {
    const size = Math.min(BIG, (to - from) * 0.84)
    if (size < SMALL) return
    const many = Math.max(1, Math.floor(height / (size * 1.9)))
    for (let i = 0; i < many; i++) {
      const lean = i % 2 ? 0.6 : 0.4
      const room = to - from - size
      places.push({ x: from + size / 2 + room * lean, y: ((i + 0.5) * height) / many, size })
    }
  }
  const row = (from: number, to: number) => {
    const size = Math.min(BIG, (to - from) * 0.84)
    if (size < SMALL) return
    const many = Math.max(1, Math.floor((maze.right - maze.left) / (size * 2.4)))
    for (let i = 0; i < many; i++) {
      const x = maze.left + ((i + 0.5) * (maze.right - maze.left)) / many
      places.push({ x, y: (from + to) / 2, size })
    }
  }
  column(0, maze.left)
  column(maze.right, width)
  row(0, maze.top)
  row(maze.bottom, height)
  if (!strip) return places
  return places.filter(
    ({ x, y, size }) =>
      x + size / 2 < strip.left ||
      x - size / 2 > strip.right ||
      y + size / 2 < strip.top ||
      y - size / 2 > strip.bottom,
  )
}
