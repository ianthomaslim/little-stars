/** The bones of everybody who walks: how the head turns and the feet trot. The drawings are in Walkers.tsx. */
const r = (value: number) => Math.round(value * 100) / 100

export type Pose = { dx: number; dy: number; walked: number; /** How lively the feet go, from 0 to 1. */ trot: number }

/** Steps of this length, in cells. */
const STRIDE = 0.34

/** Turns the head, and moves the feet. */
export function pose(el: HTMLElement, { dx, dy, walked, trot }: Pose): void {
  const set = (bone: string, transform: string) => {
    const part = el.querySelector<SVGGElement>(bone)
    if (part) part.style.transform = transform
  }
  const swing = (walked / STRIDE) * Math.PI
  const lift = Math.abs(Math.sin(swing)) * trot
  set('[data-bone=bob]', `translateY(${r(-lift * 5)}px)`)
  set('[data-bone=head]', `translate(${r(dx * 3)}px, ${r(dy * 2)}px) rotate(${r(dx * 6)}deg)`)
  set('[data-bone=ears]', `translate(${r(-dx * 3)}px, ${r(-dy * 1.5)}px)`)
  set('[data-bone=face]', `translate(${r(dx * 8)}px, ${r(dy * (dy < 0 ? 9 : 4))}px)`)
  set('[data-bone=wings]', `scaleY(${r(1 - 0.55 * trot * Math.abs(Math.sin(swing * 3.1)))})`)
  for (const foot of [0, 1]) {
    const phase = Math.sin(swing + foot * Math.PI)
    const up = Math.max(0, phase) * trot
    const along = Math.cos(swing + foot * Math.PI) * trot
    set(`[data-foot="${foot}"]`, `translate(${r(along * dx * 5)}px, ${r(-up * 6 + along * dy * 3)}px)`)
  }
}
