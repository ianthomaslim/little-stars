/** What is said in three languages by the toys that can speak them: how it is written, how it sounds, its recordings. */
import { pinyinOf, zhClip } from '../data/chinese'
import { plain } from '../data/kalimat'
import type { Line } from '../lib/clips'

export const TONGUES = ['en', 'id', 'zh'] as const
export type Tongue = (typeof TONGUES)[number]

export const GREETINGS: Record<Tongue, string> = { en: 'Hello', id: 'Halo', zh: '你好' }
export const TONGUE_NAMES: Record<Tongue, string> = { en: 'English', id: 'Bahasa Indonesia', zh: 'Mandarin' }
export const nextTongue = (tongue: Tongue): Tongue => TONGUES[(TONGUES.indexOf(tongue) + 1) % TONGUES.length]
export const isTongue = (id: unknown): id is Tongue => (TONGUES as readonly unknown[]).includes(id)

/** A sentence in the three languages, with how the Mandarin one is said. */
export type Said = Record<Tongue, string> & { sound: string }
export const said = (en: string, id: string, zh: string, sound: string): Said => ({ en, id, zh, sound })
/** Before another third tone the third is said as a second, and still written as a third: "yu3/2 san3". */
const written = (sound: string): string => sound.replace(/\/\d/g, '')
const heard = (sound: string): string => sound.replace(/\d\//g, '')
/** For a grown-up: zhè shì wǒ de tóu. */
export const pinyinFor = ({ sound }: Said): string => pinyinOf(written(sound))

/** The name of a recording is how it is said: z-zhe4shi4wo3de5tou2, d-inikepalaku. */
export const clipOf = (words: Said, tongue: Exclude<Tongue, 'en'>): string =>
  tongue === 'id' ? `d-${plain(words.id)}` : zhClip(heard(words.sound).replaceAll(' ', ''))
export const lineOf = (words: Said, tongue: Exclude<Tongue, 'en'>): Line => [clipOf(words, tongue)]

/** The recordings that are not English, with what they say. */
export const clipsOf = (all: readonly Said[]): readonly { clip: string; tongue: 'id' | 'zh'; text: string }[] =>
  all.flatMap((words) =>
    (['id', 'zh'] as const).map((tongue) => ({ clip: clipOf(words, tongue), tongue, text: words[tongue] })),
  )
