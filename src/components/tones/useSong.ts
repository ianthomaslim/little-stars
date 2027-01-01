/**
 * One song of Tone Birds: it is sung, and she finds who sang it, draws it, or picks the picture or the word that it is.
 * Every bird that is called flies its own tune, so a wrong one can be heard and seen next to the right one.
 */
import { useRef, useState } from 'react'
import { hasAllFour, heightAt, NAMES, soundIn, sungOf, type Sung, type Tone } from '../../data/tones'
import {
  newBirds,
  readLine,
  TONE_AGAIN,
  TONE_BACK,
  TONE_MEETS,
  TONE_TELLS,
  TONE_WHO,
  type ToneTask,
} from '../../games/tones'
import { clipsOn, hasClip, isSentence, loadLines, type Line } from '../../lib/clips'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { buzz, sfx, unlockAudio, whistle } from '../../lib/sfx'
import { markGuided, needsGuide, recordItem } from '../../lib/store'
import { useClips, useIdle } from '../../lib/talk'
import type { JobProps } from '../../lib/task'
import type { Pt } from '../../tracing/geometry'
import { FLY_MS, type Flight } from './Sky'

/** With nothing done: it is sung again, and then it is done together. */
const IDLE_MS = [12000, 13000]
/** A word is short: it is said twice, with this in between. */
const TWICE_MS = 520
/** Between the birds of the choir. */
const ROW_MS = 260
const GLAD_MS = 2400
/** Lines that are no tune at all: after so many it is done together. */
const ODD = 3

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const readingMs = (words: string) => 700 + words.length * 42
const tuneOf = (tone: Tone) => Array.from({ length: 24 }, (_, i) => heightAt(tone, i / 23))

/** What a grown-up reads when she has found it: "狗 gǒu · dog". */
function meaning({ word, row, tunes }: ToneTask): string {
  if (word) return `${word.hanzi} ${word.pinyin} · ${word.means}`
  const sung = row.map(({ marked }) => marked.join('')).join(' ')
  return tunes.length === 1 ? `${sung} · ${NAMES[tunes[0]].means}` : sung
}

export function useSong({ task, round }: { task: ToneTask; round: JobProps }) {
  const clips = useClips()
  const alive = useAlive()
  const later = useLater()
  const { watch, rest } = useIdle()
  const { kind, by, row, tunes } = task
  const lanes = tunes.length
  const [asleep, setAsleep] = useState(true)
  const [coaching, setCoaching] = useState(false)
  const [found, setFound] = useState(0)
  const [glad, setGlad] = useState(false)
  const [caption, setCaption] = useState<string | null>(null)
  const [talking, setTalking] = useState(false)
  const [flights, setFlights] = useState<Flight[]>([])
  const [away, setAway] = useState<Tone[]>([])
  const [shaken, setShaken] = useState<{ id: string; n: number } | null>(null)
  /** Which picture is being named, or which one of the choir is singing. */
  const [lit, setLit] = useState<number | null>(null)
  const [met, setMet] = useState<Tone[] | null>(null)
  const now = useRef({
    turn: 0,
    ids: 0,
    shakes: 0,
    misses: 0,
    odd: 0,
    found: 0,
    clean: true,
    firstTime: false,
    together: false,
    busy: true,
    over: false,
  })

  const nap = (on: boolean) => {
    now.current.busy = on
    setAsleep(on)
  }
  const shake = (id: string) => setShaken({ id, n: ++now.current.shakes })
  const findAt = (at: number) => {
    now.current.found = at
    setFound(at)
  }

  /** A new turn of talking: what was being said or sung before it is over. */
  const turn = () => {
    const mine = ++now.current.turn
    return () => alive() && mine === now.current.turn
  }
  /** One line. Without the voice there is time to read what it means. */
  const voice = async (line: Line, words: string | null = null) => {
    setCaption(words)
    const can = clipsOn() && line.every((part) => typeof part === 'number' || isSentence(part) || hasClip(part))
    setTalking(true)
    await clips.tell(can ? line : [])
    if (!can && words) await pause(readingMs(words))
    if (alive()) setTalking(false)
  }

  /** A bird flies its tune in its part of the sky, and whistles it. */
  const fly = async (tone: Tone, lane: number, pale = false) => {
    const id = ++now.current.ids
    setFlights((was) => [...was, { id, tone, lane, pale }])
    setAway((was) => [...was, tone])
    whistle(tuneOf(tone), FLY_MS / 1000)
    await pause(FLY_MS)
    if (alive()) setAway((was) => was.filter((_, i) => i !== was.indexOf(tone)))
    return id
  }
  const clearSky = () => setFlights([])
  /** Only what she has found is left. */
  const tidySky = () => setFlights((was) => was.filter(({ pale, lane }) => !pale && lane < now.current.found))
  const landed = (id: number) => setFlights((was) => was.filter((one) => one.id !== id))

  /** What is asked: twice, for it is short. A row of birds is heard once, one after the other. */
  const sing = async (current: () => boolean) => {
    if (task.silent) {
      await pause(200)
      return
    }
    if (kind === 'choir') {
      for (const [i, sung] of row.entries()) {
        setLit(i)
        await voice([sung.clip, ROW_MS])
        if (!current()) return
      }
      setLit(null)
      return
    }
    await voice([row[0].clip, TWICE_MS, row[0].clip])
  }

  /** The two pictures say their names, each with its tune in the sky above it. */
  const nameBoth = async (current: () => boolean) => {
    if (!task.pictures) return
    clearSky()
    for (const [i, { id }] of task.pictures.entries()) {
      const sung = sungOf(id)
      setLit(i)
      await voice([sung.clip, 200])
      if (!current()) return
      await fly(sung.tones[0], i)
      await voice([sung.clip, 420])
      if (!current()) return
    }
    setLit(null)
    await pause(300)
    clearSky()
  }

  const wait = (stage = 0) =>
    watch(() => {
      const s = now.current
      if (s.busy || s.over) return
      if (stage > 0) together()
      else {
        void sing(turn())
        wait(1)
      }
    }, IDLE_MS[Math.min(stage, 1)])

  /** The hand shows it, and nothing else answers. */
  function together() {
    const s = now.current
    if (s.over) return
    rest()
    if (!s.firstTime) s.clean = false
    s.together = true
    setMet(null)
    setLit(null)
    tidySky()
    setCoaching(true)
    nap(false)
    void sing(turn())
  }

  const begin = async () => {
    const s = now.current
    const current = turn()
    await pause(round.index === 0 ? 350 : 150)
    if (!current()) return
    if (s.firstTime) {
      const fresh = newBirds(kind)
      if (fresh.length > 0) setMet([])
      await voice([TONE_TELLS[by === 'written' ? 'find' : kind], 250], TONE_TELLS[by === 'written' ? 'find' : kind])
      if (!current()) return
      for (const tone of fresh) {
        setMet(fresh.slice(0, fresh.indexOf(tone) + 1))
        await voice([TONE_MEETS[tone], 150], TONE_MEETS[tone])
        if (!current()) return
        await fly(tone, 0)
        await voice([soundIn('ma', tone).clip, 450], TONE_MEETS[tone])
        if (!current()) return
        clearSky()
      }
      if (fresh.length > 0) {
        setMet(null)
        await voice([TONE_WHO, 300], TONE_WHO)
        if (!current()) return
      }
      setCaption(null)
    }
    await nameBoth(current)
    if (!current()) return
    await sing(current)
    if (!current() || s.over || s.together) return
    nap(false)
    if (s.firstTime) together()
    else wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(task.guide)
    loadLines([
      ...row.map(({ clip }) => [clip]),
      ...(task.pictures ?? []).map(({ id }) => [sungOf(id).clip]),
      ...(tunes.length === 1 ? [[NAMES[tunes[0]].clip]] : []),
    ])
    void begin()
  })

  const ready = () => {
    unlockAudio()
    return !now.current.busy && !now.current.over
  }

  /** All of it has been found. `flown`: the birds have been in the sky already. */
  const win = async (flown: boolean) => {
    const s = now.current
    s.over = true
    const current = turn()
    rest()
    nap(true)
    setCoaching(false)
    setLit(null)
    round.onRight(s.clean || s.firstTime)
    if (s.firstTime) markGuided(task.guide)
    else recordItem(task.key, !s.clean)
    setGlad(true)
    const glad = pause(GLAD_MS)
    if (!flown) await fly(tunes[0], 0)
    sfx.correct()
    buzz()
    await pause(420)
    if (!current()) return
    const words = meaning(task)
    if (kind === 'choir') {
      for (const [i, { clip }] of row.entries()) {
        setLit(i)
        await voice([clip, 120], words)
      }
      setLit(null)
    } else {
      await voice(
        [row[0].clip, ...(tunes.length === 1 && by !== 'picture' ? [380, NAMES[tunes[0]].clip] : [500, row[0].clip])],
        words,
      )
    }
    await glad
    if (alive()) later(round.onNext, 450)
  }

  /** The wrong one is heard, and then the right one once more. */
  const slip = async (wrong: Tone | null, own: Sung | null) => {
    const s = now.current
    if (!s.firstTime) s.clean = false
    s.misses++
    round.onWrong()
    rest()
    nap(true)
    sfx.wrong()
    const current = turn()
    await pause(260)
    if (wrong && current()) {
      const flying = fly(wrong, s.found, true)
      if (own) await voice([220, own.clip])
      const id = await flying
      await pause(250)
      landed(id)
    }
    if (!current()) return
    if (kind === 'choir') {
      // A row is called from the beginning.
      findAt(0)
      clearSky()
    }
    await sing(current)
    if (!current() || s.together) return
    nap(false)
    if (s.misses >= 2) together()
    else wait()
  }

  /** The same letters in her tune, where every bird can sing them. */
  const inTune = (tone: Tone): Sung | null => {
    const { plain } = kind === 'choir' ? row[0] : { plain: [tunes.length === 1 ? row[0].plain[0] : ''] }
    return hasAllFour(plain[0]) ? soundIn(plain[0], tone) : null
  }

  /** The next tune has been found. */
  const gotOne = async (tone: Tone) => {
    const s = now.current
    const lane = s.found
    // A row that is still being sung does not go on over her own bird.
    turn()
    setLit(null)
    findAt(lane + 1)
    const last = s.found === tunes.length
    if (last) {
      s.over = true
      rest()
      nap(true)
    } else if (!s.together) wait()
    if (kind === 'choir') void voice([row[lane].clip])
    await fly(tone, lane)
    if (last && alive()) void win(true)
  }

  /** A bird on the wire is called. */
  const call = (tone: Tone) => {
    const s = now.current
    if (!ready() || away.includes(tone)) return
    if (tone === tunes[s.found]) return void gotOne(tone)
    shake(`bird-${tone}`)
    if (s.together) return void sfx.tap()
    void slip(tone, inTune(tone))
  }

  /** She has drawn a line in the sky. */
  const drawn = (points: Pt[]) => {
    const s = now.current
    if (!ready()) return
    const read = readLine(points)
    if (read === 'short') return void sfx.tap()
    if (read === tunes[s.found]) return void gotOne(read)
    shake('sky')
    if (read === 'back' || read === null) {
      // That is a slip of the finger, and not of the ear.
      s.odd++
      sfx.flip()
      if (s.odd >= ODD && !s.together) return together()
      const current = turn()
      const words = read === 'back' ? TONE_BACK : TONE_AGAIN
      void voice([words], words).then(() => current() && setCaption(null))
      if (!s.together) wait()
      return
    }
    if (s.together) return void sfx.tap()
    void slip(read, inTune(read))
  }

  /** One of two pictures. */
  const pickPicture = (at: number) => {
    const s = now.current
    if (!ready() || !task.pictures) return
    const word = task.pictures[at]
    if (word.id === task.word!.id) return void win(false)
    shake(`card-${at}`)
    if (s.together) return void sfx.tap()
    const sung = sungOf(word.id)
    void slip(sung.tones[0], sung)
  }
  /** One of the four ways to write it. */
  const pickWritten = (at: number) => {
    const s = now.current
    if (!ready() || !task.written) return
    const sung = task.written[at]
    if (sung.tones[0] === tunes[0]) return void win(false)
    shake(`card-${at}`)
    if (s.together) return void sfx.tap()
    void slip(sung.tones[0], sung)
  }

  const next: Tone | undefined = tunes[found]
  return {
    asleep,
    coaching,
    found,
    glad,
    caption: caption ?? null,
    talking: talking || clips.talking,
    flights,
    lanes,
    away,
    shaken,
    lit,
    /** While the birds are introduced, only those that have been are on the wire. */
    birds: met ?? task.birds,
    /** The line to draw along: from the beginning, or because it is done together. */
    along: by === 'line' && next && (task.open || coaching) && !glad ? { tone: next, lane: found } : null,
    /** What the hand points at. */
    shown: !coaching || !next ? null : next,
    call,
    drawn,
    pickPicture,
    pickWritten,
    hear: () => {
      const s = now.current
      if (s.over) return
      if (!ready()) return void sfx.tap()
      setCaption(null)
      if (task.silent) {
        const current = turn()
        void voice([TONE_TELLS.read], TONE_TELLS.read).then(() => current() && setCaption(null))
      } else void sing(turn())
      if (!s.together) wait()
    },
    showMe: () => {
      unlockAudio()
      if (!now.current.over) {
        setCaption(null)
        together()
      }
    },
  }
}
export type Song = ReturnType<typeof useSong>
