/**
 * One guest on Panda TV: the panda asks, the guest answers, and she finds the picture. All of it is in Chinese, one
 * sentence after the other, and nothing on the table answers until it has been heard.
 */
import { useRef, useState } from 'react'
import { pinyinOf, WORD_SETS, zhClip, ZH_PHRASES, type Chinese } from '../../data/chinese'
import { ANIMALS, TALK, type Said, type Tile } from '../../data/tv'
import { meetWord, said as heard } from '../../games/chinese'
import { mixed, tilesOf, TV_ALOUD, TV_TELLS, type Card, type TvTask } from '../../games/tv'
import { clipsOn, hasClip, isSentence, loadLines, type Line } from '../../lib/clips'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { pick } from '../../lib/random'
import { buzz, sfx, unlockAudio } from '../../lib/sfx'
import { markGuided, needsGuide, recordItem } from '../../lib/store'
import { useClips, useIdle } from '../../lib/talk'
import type { JobProps } from '../../lib/task'
import { actOf, noises } from './noises'

/** With nothing tapped: it is said again, and then it is done together. */
const IDLE_MS = [12000, 13000]
const BREATH_MS = 200
/** How long a guest is on the air when it is right, and how long it stays quiet for her own voice. */
const ACT_MS = 3400
const ALOUD_MS = 3200
export const MOST_CANDLES = 12
const NUMBERS = WORD_SETS[2].words

/** What is being said: by the panda or the guest in a bubble, by Twinkle (in English) in the bar at the top. */
export type Talk = {
  who: 'panda' | 'guest' | 'star'
  clips: Line
  hanzi: string
  pinyin: string
  means: string
  /** What it means may be read in the bar at once: it gives nothing away. */
  told?: boolean
}
export type Phase = 'meet' | 'play' | 'build' | 'aloud' | 'act'

const by = (who: Talk['who'], { clip, ...said }: Said): Talk => ({ who, clips: [clip], ...said })
const inEnglish = (text: string): Talk => ({ who: 'star', clips: [text], hanzi: '', pinyin: '', means: text })
const thisIs = (word: Chinese): Talk => ({
  who: 'panda',
  clips: [zhClip(ZH_PHRASES.this[0]), 60, ...heard(word)],
  hanzi: `这是${word.hanzi}。`,
  pinyin: `Zhè shì ${pinyinOf(word.id)}.`,
  means: `This is: ${word.means}.`,
  told: true,
})
const wordAlone = (word: Chinese): Talk => ({
  who: 'panda',
  clips: heard(word),
  hanzi: word.hanzi,
  pinyin: word.pinyin,
  means: word.means,
  told: true,
})

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const readingMs = ({ hanzi, means }: Talk) => 700 + (hanzi.length * 90 || means.length * 42)

/** What is asked, and by whom. The guest of a riddle asks it itself. */
function asking({ kind, ask, says }: TvTask): Talk[] {
  if (kind === 'answer' || kind === 'me') return [by('panda', ask)]
  if (kind === 'riddle') return [by('guest', says), by('guest', ask)]
  return [by('panda', ask), by('guest', says)]
}

type Options = {
  task: TvTask
  round: JobProps
  /** What goes on the air is remembered for the end of the show. */
  onAir: (card: Card) => void
}

export function useShow({ task, round, onAir }: Options) {
  const clips = useClips()
  const alive = useAlive()
  const later = useLater()
  const { watch, rest } = useIdle()
  const { kind, wants, cards, candles } = task
  const [phase, setPhase] = useState<Phase>(task.meet ? 'meet' : 'play')
  const [line, setLine] = useState<Talk | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [asleep, setAsleep] = useState(true)
  const [coaching, setCoaching] = useState(false)
  const [placed, setPlaced] = useState<string[]>([])
  const [lit, setLit] = useState(0)
  const [chosen, setChosen] = useState<Card | null>(null)
  const [tiles, setTiles] = useState<Tile[]>([])
  const [laid, setLaid] = useState(0)
  const [shaken, setShaken] = useState<{ id: string; n: number } | null>(null)
  const now = useRef({
    turn: 0,
    misses: 0,
    shakes: 0,
    clean: true,
    firstTime: false,
    together: false,
    /** Something has to be heard first. */
    busy: true,
    over: false,
    phase: (task.meet ? 'meet' : 'play') as Phase,
    placed: [] as string[],
    lit: 0,
    laid: 0,
    chosen: null as Card | null,
  })

  const go = (next: Phase) => {
    now.current.phase = next
    setPhase(next)
  }
  const nap = (on: boolean) => {
    now.current.busy = on
    setAsleep(on)
  }
  const shake = (id: string) => setShaken({ id, n: ++now.current.shakes })

  /** One after the other. True when all of it has been said, and nothing else came between. */
  async function tell(list: readonly Talk[]): Promise<boolean> {
    const mine = ++now.current.turn
    const current = () => alive() && mine === now.current.turn
    setSpeaking(true)
    for (const one of list) {
      setLine(one)
      const can = clipsOn() && one.clips.every((part) => typeof part === 'number' || isSentence(part) || hasClip(part))
      await clips.tell(can ? [...one.clips, BREATH_MS] : [])
      if (!can && current()) await pause(readingMs(one))
      if (!current()) return false
    }
    setSpeaking(false)
    return true
  }

  /** What is asked at this moment: also her own sentence, while she puts it together. */
  const asked = (): Talk[] => {
    const { phase: at, chosen: mine } = now.current
    return at === 'build' && mine ? [by('guest', mine.said!)] : asking(task)
  }

  const wait = (stage = 0) =>
    watch(() => {
      const s = now.current
      if (s.busy || s.over) return
      if (stage > 0) together()
      else {
        void tell(asked())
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
    setCoaching(true)
    nap(false)
    void tell(asked())
  }

  const ask = async () => {
    const s = now.current
    if (s.phase === 'meet') go('play')
    const through = await tell([...(s.firstTime ? [inEnglish(TV_TELLS[kind])] : []), ...asked()])
    if (!alive() || s.over || s.together) return
    nap(false)
    if (through && s.firstTime) together()
    else wait()
  }

  /** A word that is new is shown and said before anybody uses it. */
  const begin = async () => {
    if (round.index === 0) await tell([by('panda', TALK.everybody)])
    if (!alive() || now.current.together) return
    if (task.meet) {
      const word = task.meet
      await tell([{ ...wordAlone(word), clips: meetWord(heard(word)) }])
      if (!alive() || now.current.together) return
    }
    void ask()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(task.guide)
    loadLines([
      ...asking(task).map((one) => one.clips),
      ...cards.map((card) => (card.said ? [card.said.clip] : heard(card.word))),
      [TALK.great, TALK.right, TALK.clever, TALK.again].map(({ clip }) => clip),
    ])
    if (kind === 'who' || kind === 'riddle') noises.roll()
    void begin()
  })

  /** It is right: the lamp goes on, and the guest is on the air. */
  const win = async (last: readonly Talk[]) => {
    const s = now.current
    s.over = true
    rest()
    nap(true)
    setCoaching(false)
    round.onRight(s.clean || s.firstTime)
    if (s.firstTime) markGuided(task.guide)
    else recordItem(task.key, !s.clean)
    go('act')
    sfx.correct()
    buzz()
    const act = kind === 'can' || (kind === 'me' && task.about === 'can') ? actOf(showing().word.id) : null
    later(() => (act ? noises.act(act) : kind === 'age' ? noises.blow() : noises.applause()), 420)
    if (act) later(noises.applause, 2100)
    await Promise.all([
      tell([...last, by('panda', pick(Math.random, [TALK.great, TALK.right, TALK.clever]))]),
      pause(ACT_MS),
    ])
    if (alive()) later(round.onNext, 380)
  }
  /** The picture that is on the air. */
  const showing = (): Card => now.current.chosen ?? cards.find(({ id }) => id === wants[wants.length - 1]) ?? cards[0]

  const slip = async (why: readonly Talk[]) => {
    const s = now.current
    if (!s.firstTime) s.clean = false
    s.misses++
    round.onWrong()
    rest()
    sfx.wrong()
    nap(true)
    await tell([...why, by('panda', TALK.again), ...asked().slice(-1)])
    if (!alive() || s.together) return
    nap(false)
    if (s.misses >= 2) together()
    else wait()
  }

  const ready = () => {
    unlockAudio()
    return !now.current.busy && !now.current.over
  }

  /** A picture is put on the air. */
  const choose = (card: Card) => {
    const s = now.current
    if (!ready() || s.phase !== 'play' || s.placed.includes(card.id)) return
    if (kind === 'me') {
      rest()
      s.chosen = card
      setChosen(card)
      setTiles(mixed(Math.random, tilesOf(task.about, card)))
      go('build')
      sfx.pop()
      nap(true)
      void tell([by('guest', card.said!)]).then(() => {
        if (!alive()) return
        nap(false)
        if (!s.together) wait()
      })
      return
    }
    const right = card.id === wants[s.placed.length]
    if (s.together && !right) {
      shake(card.id)
      return void sfx.tap()
    }
    if (kind === 'answer') {
      // Whatever she picks is said aloud: an answer to another question sounds funny.
      rest()
      nap(true)
      if (right) {
        place(card)
        void win([by('guest', card.said!)])
      } else {
        shake(card.id)
        void slip([by('guest', card.said!)])
      }
      return
    }
    if (!right) {
      shake(card.id)
      void slip(kind === 'have' ? [] : [thisIs(card.word)])
      return
    }
    place(card)
    if (s.placed.length < wants.length) {
      sfx.chime(4)
      void tell(asked().slice(-1))
      if (!s.together) wait()
      return
    }
    const animal = ANIMALS.find(({ word }) => word === card.word)
    void win([by('guest', kind === 'riddle' && animal ? animal.said : task.says)])
  }
  const place = (card: Card) => {
    now.current.placed = [...now.current.placed, card.id]
    setPlaced(now.current.placed)
    sfx.pop()
    onAir(card)
  }

  /** One candle on the cake, or one off it. She counts along in Chinese. */
  const light = (more: 1 | -1) => {
    const s = now.current
    if (!ready() || candles === undefined) return
    if (s.together && (more > 0 ? s.lit >= candles : s.lit <= candles)) return void sfx.tap()
    const next = s.lit + more
    if (next < 0 || next > MOST_CANDLES) return void sfx.tap()
    s.lit = next
    setLit(next)
    if (more > 0) noises.candle(next)
    else sfx.flip()
    const word = NUMBERS[next - 1]
    if (word) void tell([wordAlone(word)])
    if (!s.together) wait()
  }
  /** The cake goes on the air. */
  const serve = () => {
    const s = now.current
    if (!ready() || s.lit === 0) return
    if (s.lit === candles) return void win([by('guest', task.says)])
    if (s.together) return void sfx.tap()
    const word = NUMBERS[s.lit - 1]
    void slip(word ? [wordAlone(word)] : [])
  }

  /** The next word of her own sentence. */
  const lay = (tile: Tile) => {
    const s = now.current
    if (!ready() || s.phase !== 'build' || !s.chosen) return
    const order = tilesOf(task.about, s.chosen)
    const talk: Talk = { who: 'guest', clips: [tile.clip], hanzi: tile.hanzi, pinyin: tile.pinyin, means: '' }
    if (order[s.laid].hanzi !== tile.hanzi) {
      shake(tile.hanzi)
      if (s.together) return void sfx.tap()
      void slip([talk])
      return
    }
    s.laid++
    setLaid(s.laid)
    sfx.pop()
    if (s.laid < order.length) {
      void tell([talk])
      if (!s.together) wait()
      return
    }
    void aloud(s.chosen)
  }
  /** It is hers now: she hears it once more, and then the microphone is for her. */
  const aloud = async (card: Card) => {
    rest()
    nap(true)
    onAir(card)
    sfx.chime(5)
    await tell([
      by('guest', card.said!),
      now.current.firstTime || round.index === 0 ? inEnglish(TV_ALOUD) : by('panda', TALK.turn),
    ])
    if (!alive()) return
    go('aloud')
    await pause(ALOUD_MS)
    if (alive()) void win([])
  }

  const target = cards.find(({ id }) => id === wants[placed.length]) ?? cards[0]
  return {
    phase,
    line,
    talking: speaking || clips.talking,
    asleep,
    placed,
    lit,
    chosen,
    tiles,
    laid,
    shaken,
    /** What the hand points at. */
    shown: !coaching
      ? null
      : phase === 'build' && chosen
        ? tilesOf(task.about, chosen)[laid]?.hanzi
        : candles !== undefined
          ? lit < candles
            ? 'more'
            : lit > candles
              ? 'less'
              : 'ready'
          : target?.id,
    act: kind === 'can' || (kind === 'me' && task.about === 'can') ? actOf((chosen ?? showingOf(task)).word.id) : null,
    choose,
    light,
    serve,
    lay,
    hear: () => {
      const s = now.current
      if (s.over) return
      if (!ready()) return void sfx.tap()
      void tell(asked())
      if (!s.together) wait()
    },
    showMe: () => {
      const s = now.current
      unlockAudio()
      if (s.over || s.phase === 'aloud') return
      if (s.phase === 'meet') go('play')
      together()
    },
  }
}
const showingOf = ({ cards, wants }: TvTask): Card => cards.find(({ id }) => id === wants[0]) ?? cards[0]
export type Show = ReturnType<typeof useShow>
