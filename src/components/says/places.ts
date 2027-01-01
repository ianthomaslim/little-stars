/** Where things can be in the playroom. It is drawn twice, and everything has its places in both. */
import type { Place } from '../../games/says'

export const WIDE = { w: 640, h: 420 }
export const TALL = { w: 400, h: 560 }
/** The middle of whatever lies there, and how wide it is. */
const AT: Record<Place, { wide: [number, number]; tall: [number, number] }> = {
  ontable: { wide: [135, 196], tall: [112, 262] },
  undertable: { wide: [135, 328], tall: [112, 398] },
  onchair: { wide: [502, 242], tall: [312, 312] },
  underchair: { wide: [502, 336], tall: [312, 414] },
  inbox: { wide: [338, 292], tall: [206, 462] },
  onshelf: { wide: [520, 92], tall: [300, 92] },
}
/** Where a place is, in hundredths of the room: for both ways of drawing it. */
export function spot(place: Place): Record<'--wx' | '--wy' | '--tx' | '--ty', string> {
  const { wide, tall } = AT[place]
  const percent = (n: number, of: number) => `${Math.round((n / of) * 10000) / 100}%`
  return {
    '--wx': percent(wide[0], WIDE.w),
    '--wy': percent(wide[1], WIDE.h),
    '--tx': percent(tall[0], TALL.w),
    '--ty': percent(tall[1], TALL.h),
  }
}
