/**
 * The heads of the friends. They are the pictures of the app without their eyes and mouths, so that others can be drawn
 * in: a picture always looks the same, and a friend does not.
 */
import type { Who } from '../books/people'

export type Head = {
  /** Which paths of the picture are left out: the eyes, the mouth, a tongue. */
  without: readonly number[]
  /** The middle of each eye in the 32 by 32 picture, and how big it is. */
  eyes: readonly [x1: number, x2: number, y: number, r: number]
  /** The middle of the mouth, and how big it is beside the others. */
  mouth: readonly [x: number, y: number, size: number]
  /** The colour of the eyelids. */
  lid: string
  /** A nose, where the picture has it in one piece with the mouth. */
  nose?: string
}

export const HEADS = {
  bear: { without: [6, 7, 9], eyes: [11.5, 20.5, 14.6, 2.9], mouth: [16, 23.3, 0.82], lid: '#7b4838' },
  rabbit: { without: [7, 9, 10, 11], eyes: [11.2, 20.8, 17.6, 2.9], mouth: [16, 25.2, 0.9], lid: '#a99eb8' },
  cat: { without: [8, 9, 10], eyes: [11.2, 20.8, 17, 2.9], mouth: [16, 24.6, 1], lid: '#ec8b22' },
  dog: { without: [2, 5, 6, 8], eyes: [12.3, 19.7, 12.6, 2.7], mouth: [16, 23.6, 1], lid: '#d3985a' },
  fox: {
    without: [6, 7, 8],
    eyes: [11, 20.2, 16.6, 2.8],
    mouth: [15.6, 25.6, 0.88],
    lid: '#d95d12',
    nose: 'M13.6 20.9h4q.8 .1 .4 .9l-1.7 1.7q-.7 .6 -1.4 0l-1.7 -1.7q-.4 -.8 .4 -.9z',
  },
  panda: { without: [4, 5, 7], eyes: [11.1, 20.9, 16.3, 2.7], mouth: [16, 23.6, 0.9], lid: '#4b4276' },
  tiger: { without: [13, 14], eyes: [11.3, 20.7, 14.4, 2.8], mouth: [16, 24.8, 0.86], lid: '#dd6514' },
  monkey: { without: [4, 6, 7], eyes: [12.1, 19.9, 14, 2.7], mouth: [16, 22.3, 0.86], lid: '#c87f6b' },
  frog: { without: [3, 4], eyes: [9.5, 22.5, 8.5, 3.2], mouth: [16, 21.8, 1.35], lid: '#00a851' },
  lion: { without: [6, 7], eyes: [12, 20, 12.9, 2.6], mouth: [16, 23.6, 0.8], lid: '#e3921a' },
} satisfies Partial<Record<Who, Head>>

export type Friend = keyof typeof HEADS
export const FRIENDS = Object.keys(HEADS) as Friend[]
export const isFriend = (id: string): id is Friend => Object.hasOwn(HEADS, id)

const PICTURES = import.meta.glob<string>(
  '../assets/emoji/{bear,rabbit,cat,dog,fox,panda,tiger,monkey,frog,lion}.svg',
  {
    eager: true,
    query: '?raw',
    import: 'default',
  },
)

/** The picture of a head, path by path. */
export const pathsOf = (who: Friend): string[] => PICTURES[`../assets/emoji/${who}.svg`].match(/<path[^>]*\/>/g) ?? []

const urls = new Map<Friend, string>()

/** The head without its eyes and its mouth. */
export function headUrl(who: Friend): string {
  let url = urls.get(who)
  if (!url) {
    const without: readonly number[] = HEADS[who].without
    const paths = pathsOf(who).filter((_, i) => !without.includes(i))
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 32 32">${paths.join('')}</svg>`
    url = `data:image/svg+xml,${encodeURIComponent(svg)}`
    urls.set(who, url)
  }
  return url
}
