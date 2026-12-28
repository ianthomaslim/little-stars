/** A sticker's name in each language she is learning: the word to read, and how to hear it. */
import { KATA, kataClip } from '../data/bahasa'
import { WORDS, zhClip, type Look } from '../data/chinese'
import { SOUNDS } from '../data/cast'
import { emojiName, oneOf, type EmojiId } from '../data/emoji'

export type Name = {
  lang: 'en' | 'id' | 'zh'
  /** As it is written. */
  text: string
  /** Chinese as a grown-up reads it. */
  pinyin?: string
  /** Said by the device's own voice... */
  say?: string
  /** ...or by a recording. */
  clip?: string
}

/** The words for "flower" were taught with a tulip. The sticker called "flower" is the sunflower. */
const TAUGHT_AS: Partial<Record<EmojiId, EmojiId | null>> = { sunflower: 'tulip', tulip: null }

/** True for the plain picture: not three of them, or a red one. */
const shows = (look: Look, id: EmojiId | null | undefined) => look.emoji === id && Object.keys(look).length === 1

export function namesOf(id: EmojiId): Name[] {
  const names: Name[] = [
    { lang: 'en', text: emojiName(id), say: [`${oneOf(id)}.`, SOUNDS[id]].filter(Boolean).join(' ') },
  ]
  const taught = id in TAUGHT_AS ? TAUGHT_AS[id] : id
  const bahasa = KATA.find((word) => shows(word.look, taught))
  if (bahasa) names.push({ lang: 'id', text: bahasa.written, clip: kataClip(bahasa.id) })
  const chinese = WORDS.find((word) => shows(word.look, taught))
  if (chinese) names.push({ lang: 'zh', text: chinese.hanzi, pinyin: chinese.pinyin, clip: zhClip(chinese.id) })
  return names
}
