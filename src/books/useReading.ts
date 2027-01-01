/** Reading a book aloud: line by line, with the word that is being said, or just one word. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { soundIn } from '../data/sounds'
import { bufferOf, clipsOn, playLine, stopClips, type Line as Clips } from '../lib/clips'
import { useAlive } from '../lib/hooks'
import { prepareLines, readLine, readWord as hearWord, stopReading } from '../lib/readaloud'
import { speak, stopSpeaking, voiceOn } from '../lib/speech'
import { bare, linesOf, type Book, type Lang } from './book'
import { named, wasRead } from './named'
import { partsOf } from './soundout'

/** A breath between two lines. */
const BREATH_MS = 320
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Between the sounds of a word: f, i, sh. */
const SOUND_GAP_MS = 170

/** What the device's voice is told when there is no recording. */
export const SPOKEN_IN: Record<Lang, 'id-ID' | 'zh-CN' | undefined> = { en: undefined, id: 'id-ID', zh: 'zh-CN' }

/**
 * What is being read: the line, counted through the whole book, and the word in it. Without a word it is all of it.
 * `part` is the sound it has got to while a word is sounded out.
 */
export type Lit = { line: number; word: number | null; part?: number }

/**
 * A line of a book of her own was recorded as a sentence, and nobody wrote down when each word comes. It is as good as
 * right when every word gets its share by its letters, and a comma or a dot a little of its own.
 */
async function follow(
  line: number,
  words: readonly string[],
  current: () => boolean,
  light: (lit: Lit) => void,
): Promise<() => void> {
  const sound = clipsOn() ? await bufferOf(words.join(' ')) : null
  if (!current()) return () => {}
  if (!sound) {
    light({ line, word: null })
    return () => {}
  }
  const long = words.map((word) => bare(word).length + 2 + (/[.,!?]$/.test(word) ? 3 : 0))
  const all = long.reduce((sum, one) => sum + one, 0)
  const timers = words.map((_, word) => {
    const before = long.slice(0, word).reduce((sum, one) => sum + one, 0)
    return setTimeout(() => current() && light({ line, word }), (before / all) * sound.duration * 1000)
  })
  return () => timers.forEach(clearTimeout)
}

export function useReading(book: Book) {
  const [lit, setLit] = useState<Lit | null>(null)
  const alive = useAlive()
  const turn = useRef(0)

  const hush = useCallback(() => {
    turn.current++
    stopReading()
    stopClips()
    stopSpeaking()
    setLit(null)
  }, [])
  useEffect(() => hush, [hush])

  /** Reads so many lines from this one on. True when it got to the end. */
  const read = useCallback(
    async (from: number, count: number): Promise<boolean> => {
      hush()
      if (!voiceOn()) return false
      const mine = turn.current
      const current = () => alive() && turn.current === mine
      const lines = linesOf(book)
      prepareLines(book.id, from, count)
      for (let line = from; line < from + count; line++) {
        if (line > from) await pause(BREATH_MS)
        if (!current()) return false
        const { text } = lines[line]
        const read =
          wasRead(text) && (await readLine(book.id, line, current, (word) => current() && setLit({ line, word })))
        if (!current()) return false
        if (!read) {
          const stop = await follow(line, lines[line].words.map(named), current, setLit)
          await speak(named(text), { lang: SPOKEN_IN[book.lang] })
          stop()
        }
        if (!current()) return false
        setLit(null)
      }
      return true
    },
    [alive, book, hush],
  )

  /** One word, for when she reads by herself and needs a hand. In the first readers it is sounded out before. */
  const readWord = useCallback(
    async (line: number, word: number): Promise<void> => {
      const text = linesOf(book)[line].words[word]
      const sounds = book.row === 'first' ? partsOf(text, book.lang) : null
      hush()
      if (!voiceOn()) return
      const mine = turn.current
      const current = () => alive() && turn.current === mine
      setLit({ line, word })
      if (sounds && clipsOn()) {
        // A syllable in Bahasa has one recording; a sound in English has a short one for being run together with others.
        const clip = (sound: string) => (book.lang === 'id' ? sound : soundIn(sound, SOUND_GAP_MS))
        const heard = sounds.flatMap(({ magic }, part) => (magic === undefined ? [part] : []))
        const clips: Clips = heard.flatMap((part, i) => [...(i > 0 ? [SOUND_GAP_MS] : []), clip(sounds[part].sound)])
        await playLine(clips, (at) => current() && setLit({ line, word, part: heard[at / 2] }))
        if (current()) await pause(BREATH_MS)
        if (!current()) return
        setLit({ line, word })
      }
      const read = wasRead(text) && (await hearWord(book.lang, bare(text), current))
      if (!read && current()) await speak(named(bare(text)), { lang: SPOKEN_IN[book.lang] })
      if (current()) setLit(null)
    },
    [alive, book, hush],
  )

  /** What something in the picture is called, in a book that is not in English. */
  const readName = useCallback(
    async (name: string): Promise<void> => {
      hush()
      if (!voiceOn()) return
      const mine = turn.current
      const current = () => alive() && turn.current === mine
      const read = await hearWord(book.lang, bare(name), current)
      if (!read && current()) await speak(name, { lang: SPOKEN_IN[book.lang] })
    },
    [alive, book, hush],
  )

  return { lit, read, readWord, readName, hush }
}
