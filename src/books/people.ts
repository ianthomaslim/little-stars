/** The people and animals of the books that have a body of their own (drawn in Figure.tsx). */
import type { EmojiId } from '../data/emoji'

/** Who has a body, with the colours of their fur or skin, and where their eyes are in the picture of the face. */
export type Look = {
  skin: string
  belly: string
  limb: string
  /** The colour around the eyes, where it is not that of the fur. */
  lid?: string
  /** The middle of each eye in the 32 by 32 picture, and how big a lid has to be to cover it. */
  eyes: readonly [x1: number, x2: number, y: number, r: number]
  tail?: 'puff' | 'long' | 'bushy' | 'curl' | 'tuft'
  /** What they have on unless a story says otherwise. */
  wears?: Outfit
}
export type Outfit = `${'dress' | 'shirt' | 'overalls' | 'scarf' | 'apron'}-${Cloth}`
export type Cloth = 'red' | 'blue' | 'green' | 'yellow' | 'pink' | 'purple' | 'white' | 'brown'

const SKIN = { skin: '#ffc83d', belly: '#ffc83d', limb: '#fdbb11' }
export const LOOKS = {
  rabbit: { skin: '#cdc4d6', belly: '#f4f0f8', limb: '#b9afc6', eyes: [12, 20, 18.8, 1.9], tail: 'puff' },
  fox: { skin: '#ff822d', belly: '#ffdea7', limb: '#ef6a17', eyes: [12, 20, 18.8, 1.9], tail: 'bushy' },
  mouse: { skin: '#cdc4d6', belly: '#f4f0f8', limb: '#b9afc6', eyes: [12, 20, 19.6, 1.9], tail: 'long' },
  lion: { skin: '#ffb02e', belly: '#ffdea7', limb: '#f29b18', eyes: [12, 20, 14.9, 1.9], tail: 'tuft' },
  wolf: { skin: '#9b9b9b', belly: '#d9d9d9', limb: '#838383', eyes: [12, 20, 15.8, 1.9], tail: 'bushy' },
  pig: { skin: '#ff8687', belly: '#fbb8ab', limb: '#f37276', eyes: [12, 20, 15.9, 1.9], tail: 'curl' },
  bear: { skin: '#a56953', belly: '#f3ad61', limb: '#8c5543', eyes: [12, 20, 16.8, 1.9], tail: 'puff' },
  dog: { skin: '#f3c07b', belly: '#ffdea7', limb: '#dca661', lid: '#f3c07b', eyes: [13, 19, 13.4, 1.9], tail: 'long' },
  cat: { skin: '#ffb02e', belly: '#ffe3b0', limb: '#ff952d', eyes: [12, 20, 16, 1.9], tail: 'long' },
  frog: { skin: '#00d26a', belly: '#fcd53f', limb: '#00b75c', eyes: [9.7, 22.3, 8.5, 3.6] },
  cow: { skin: '#f4f4f4', belly: '#fbb8ab', limb: '#dadada', eyes: [12, 20, 15, 1.9], tail: 'tuft' },
  monkey: {
    skin: '#7d4533',
    belly: '#e39d89',
    limb: '#6d3b2c',
    lid: '#e39d89',
    eyes: [13, 19, 15.8, 1.9],
    tail: 'long',
  },
  tiger: { skin: '#ffb02e', belly: '#f3eef8', limb: '#ff952d', eyes: [12, 20, 15, 1.9], tail: 'long' },
  panda: { skin: '#f4f4f4', belly: '#ffffff', limb: '#433b6b', lid: '#635994', eyes: [12, 20, 16.8, 1.9] },
  girl: { ...SKIN, eyes: [10.9, 21.1, 18.4, 3], wears: 'dress-red' },
  boy: { ...SKIN, eyes: [10.9, 21.1, 17.8, 3], wears: 'overalls-blue' },
  man: { ...SKIN, eyes: [11.4, 20.6, 17.4, 2.8], wears: 'shirt-green' },
  woman: { ...SKIN, eyes: [11.4, 20.6, 17.4, 2.8], wears: 'dress-purple' },
  grandpa: { ...SKIN, eyes: [11.4, 20.6, 17.4, 2.8], wears: 'overalls-brown' },
  grandma: { ...SKIN, eyes: [11.4, 20.6, 17.4, 2.8], wears: 'dress-blue' },
} satisfies Partial<Record<EmojiId, Look>>

export type Who = keyof typeof LOOKS
export const isWho = (id: string): id is Who => Object.hasOwn(LOOKS, id)

export const POSES = [
  'stand',
  'wave',
  'cheer',
  'hold',
  'hang',
  'walk',
  'run',
  'pull',
  'sit',
  'doze',
  'sleep',
  'head',
  'nap',
] as const
export type Pose = (typeof POSES)[number]
export const isPose = (id: string): id is Pose => (POSES as readonly string[]).includes(id)

/** The box each pose is drawn in. Standing, somebody is 150 high; the other poses keep that scale. */
export const boxOf = (pose: Pose): readonly [width: number, height: number] =>
  pose === 'sleep' ? [150, 74] : pose === 'head' || pose === 'nap' ? [66, 66] : [100, 150]
