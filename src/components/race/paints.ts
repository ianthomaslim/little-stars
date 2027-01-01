/** Every driver has a kart in a colour of its own: the paint, and its edge. */
import type { EmojiId } from '../../data/emoji'

export const PAINTS: Partial<Record<EmojiId, readonly [string, string]>> = {
  dog: ['#4D96FF', '#2468C4'],
  cat: ['#F26BB0', '#BE3F81'],
  rabbit: ['#9B5DE5', '#6F35B5'],
  pig: ['#35B9B0', '#17857E'],
  frog: ['#FF8E3C', '#CB6010'],
  fox: ['#3FB56B', '#1F8448'],
  panda: ['#F2545B', '#B92B33'],
  lion: ['#5BC0EB', '#2487B2'],
  cow: ['#FFC531', '#CC8F00'],
  koala: ['#FF7F6A', '#C94F3B'],
  monkey: ['#B6D63A', '#829D10'],
  bear: ['#7C83F2', '#4C53C4'],
  tiger: ['#2F9E8F', '#14695E'],
  mouse: ['#E98AE0', '#B152A8'],
}
