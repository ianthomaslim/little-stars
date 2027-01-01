/**
 * One voyage: somebody asks, she taps an island, and the boat sails there. Everything is said in Bahasa Indonesia, one
 * after the other, and nothing else answers while the boat is on its way.
 */
import { useRef, useState } from 'react'
import { wayTo, type Harbour } from '../../data/laut'
import {
  KATA_KAPTEN,
  pulauClip,
  TUAN_RUMAH,
  type Muatan,
  type PulauId,
  type Ucapan,
  type WargaId,
} from '../../data/nusantara'
import { arrivalSays, askAgain, spokenIn, wrongSays, type Voyage } from '../../games/pulau'
import { clipsOn, hasClip, loadLines } from '../../lib/clips'
import { calm, useAlive, useLater, useMount } from '../../lib/hooks'
import { buzz, sfx, unlockAudio } from '../../lib/sfx'
import { markGuided, needsGuide, recordItem } from '../../lib/store'
import { useClips, useIdle } from '../../lib/talk'
import type { JobProps } from '../../lib/task'
import { sailMs } from './sheet'
import type { Trip } from './SeaMap'

/** With no island tapped: what was asked is said again, and then it is done together. */
const IDLE_MS = [12000, 13000]
/** Between two sentences. */
const BREATH_MS = 180
const CARD_MS = 2300
const readingMs = (text: string) => 600 + text.length * 36
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Who is speaking, and what. On an island that she did not mean it is whoever lives there. */
export type Talk = Ucapan & { where: 'deck' | 'island' }

type Options = {
  voyage: Voyage
  round: JobProps
  from: Harbour
  onMoved: (to: PulauId) => void
  onFound: (id: PulauId, what: Muatan) => void
}

export function useVoyage({ voyage, round, from, onMoved, onFound }: Options) {
  const clips = useClips()
  const alive = useAlive()
  const later = useLater()
  const { watch, rest } = useIdle()
  const [leg, setLeg] = useState(0)
  const [here, setHere] = useState<Harbour>(from)
  const [trip, setTrip] = useState<Trip | null>(null)
  const [line, setLine] = useState<Talk | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [asleep, setAsleep] = useState(true)
  const [shown, setShown] = useState<PulauId | null>(null)
  const [visit, setVisit] = useState<{ id: PulauId; who: WargaId } | null>(null)
  const [card, setCard] = useState<{ id: PulauId; what: Muatan } | null>(null)
  const now = useRef({
    leg: 0,
    here: from,
    turn: 0,
    trips: 0,
    misses: 0,
    clean: true,
    firstTime: false,
    /** The letter has been read out to her. */
    helped: false,
    together: false,
    /** The boat is sailing, or somebody is telling something that has to be heard first. */
    busy: true,
    over: false,
  })

  const nap = (on: boolean) => {
    now.current.busy = on
    setAsleep(on)
  }

  /** One after the other. True when all of it has been said, and nothing else came between. */
  async function tell(list: readonly Ucapan[], where: Talk['where'] = 'deck'): Promise<boolean> {
    const mine = ++now.current.turn
    const current = () => alive() && mine === now.current.turn
    setSpeaking(true)
    for (const one of list) {
      setLine({ ...one, where })
      const clip = pulauClip(one.text)
      const heard = clipsOn() && hasClip(clip)
      await clips.tell(heard ? [clip, BREATH_MS] : [])
      if (!heard && current()) await pause(readingMs(one.text))
      if (!current()) return false
    }
    setSpeaking(false)
    return true
  }
  const hush = () => {
    now.current.turn++
    clips.hush()
    setSpeaking(false)
  }

  const asked = () => (voyage.letter && now.current.helped ? [voyage.letter] : voyage.asks.slice(now.current.leg))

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

  /** The hand shows which island it is. */
  function together() {
    const s = now.current
    if (s.over) return
    rest()
    if (!s.firstTime) s.clean = false
    s.together = true
    setVisit(null)
    setShown(voyage.to[s.leg])
    nap(false)
    const say = askAgain(voyage).slice(voyage.to.length > 1 ? s.leg : 0)
    void tell([{ text: KATA_KAPTEN.bersama }, ...say, { text: KATA_KAPTEN.ini }])
  }

  const ask = async () => {
    const through = await tell(asked())
    if (!alive() || now.current.over || now.current.together) return
    nap(false)
    if (through && now.current.firstTime) together()
    else wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(voyage.guide)
    loadLines([[...spokenIn(voyage).map(({ text }) => pulauClip(text))].filter(hasClip)])
    void ask()
  })

  /** It is heard again. The letter is read to her then, which is a help, and still her own voyage. */
  const hear = () => {
    const s = now.current
    unlockAudio()
    if (s.busy || s.over) return void sfx.tap()
    if (voyage.letter) s.helped = true
    void tell(asked())
    if (!s.together) wait()
  }

  const arrived = async (id: PulauId) => {
    const s = now.current
    if (!alive()) return
    onMoved(id)
    if (id !== voyage.to[s.leg]) return astray(id)
    const what = voyage.cargo[s.leg]
    const last = s.leg + 1 === voyage.to.length
    setShown(null)
    setCard({ id, what })
    onFound(id, what)
    if (last) {
      s.over = true
      round.onRight(s.clean || s.firstTime)
      if (s.firstTime) markGuided(voyage.guide)
      else recordItem(voyage.key, !s.clean || s.helped)
      sfx.correct()
      buzz()
    } else sfx.chime(4)
    await Promise.all([tell(arrivalSays(voyage, s.leg)), pause(CARD_MS)])
    if (!alive()) return
    setCard(null)
    if (last) {
      later(round.onNext, 420)
      return
    }
    // The second stop is a question of its own, and help with the first one is over.
    s.leg++
    s.misses = 0
    s.together = false
    setLeg(s.leg)
    void ask()
  }

  /** Another island: what it is called and who lives there, and then the boat goes on. */
  const astray = async (id: PulauId) => {
    const s = now.current
    if (!s.firstTime) s.clean = false
    s.misses++
    round.onWrong()
    sfx.boing()
    setVisit({ id, who: TUAN_RUMAH[id] })
    await tell(wrongSays(voyage, id), 'island')
    if (!alive()) return
    setVisit(null)
    if (s.misses >= 2) together()
    else void ask()
  }

  const tapped = (id: PulauId | null) => {
    const s = now.current
    unlockAudio()
    if (s.busy || s.over) return
    if (!id || !voyage.open.includes(id)) return void sfx.tap()
    // The hand is on the right one: no more trips to another island, only to that one.
    if (s.together && id !== voyage.to[s.leg]) return void sfx.tap()
    if (id === s.here) {
      // The boat is there already: what this island is called is worth hearing all the same.
      rest()
      void tell(wrongSays(voyage, id).slice(0, 1)).then(() => alive() && !s.busy && !s.together && wait())
      return
    }
    rest()
    hush()
    nap(true)
    const way = wayTo(s.here, id)
    const ms = calm() ? 350 : sailMs(way)
    s.here = id
    setHere(id)
    setTrip({ way, ms, n: ++s.trips })
    sfx.whoosh()
    later(() => void arrived(id), ms)
  }

  return {
    leg,
    here,
    trip,
    line,
    talking: speaking || clips.talking,
    asleep,
    shown,
    visit,
    card,
    tapped,
    hear,
    showMe: () => {
      unlockAudio()
      if (now.current.busy && !now.current.together) return void sfx.tap()
      together()
    },
  }
}
