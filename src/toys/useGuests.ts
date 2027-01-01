/** Who is in the garden at the moment, and what they do there: they come, go from plant to plant, and answer a tap. */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { calm, useLater } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { isRipe, type Garden, type Plant } from './garden'
import { settled, strolled, type Animal, type Guest } from './gardenguests'
import { trickMs, type GardenShow } from './gardenshow'
import { ANIMAL_NAMES, GARDEN_SAYS } from './words'

/** One of them comes, goes or moves on so often: in milliseconds. */
const STROLL_MS = 1900
/** The rabbit eats, and then it dances. */
const EATS_MS = 1700
const DANCES_MS = 4500
/** It waits so many moments before it helps itself. */
const PATIENT = 4

type Props = {
  garden: Garden
  /** The garden as it is this moment. */
  latest: RefObject<Garden>
  show: GardenShow
  /** Takes the carrot out of the bed, in a way that can be undone. */
  onEat: (carrot: Plant) => void
  onSay: (words: string) => void
  /** Said once in a visit. */
  onName: (words: string) => void
}

const SOUNDS: Record<Exclude<Animal, 'bird'>, () => void> = {
  butterfly: () => sfx.flutter(),
  bee: () => sfx.whirr(true),
  ladybird: () => sfx.whirr(true),
  snail: () => sfx.duck(),
  rabbit: () => sfx.spring(),
  hedgehog: () => sfx.rustle(),
}

export function useGuests({ garden, latest, show, onEat, onSay, onName }: Props) {
  const [guests, setGuests] = useState<readonly Guest[]>([])
  /** The rabbit that has a carrot in its paws. */
  const [eater, setEater] = useState<number | null>(null)
  const now = useRef(guests)
  const next = useRef(1)
  /** Until when each of them has something to do. */
  const busy = useRef(new Map<number, number>())
  const waited = useRef(0)
  const nibbled = useRef(false)
  const later = useLater()

  const visit = useCallback((all: readonly Guest[]) => {
    now.current = all
    setGuests(all)
  }, [])

  const isBusy = (id: number) => (busy.current.get(id) ?? 0) > performance.now()
  const ripeCarrots = () => latest.current.plants.filter((plant) => plant.seed === 'carrot' && isRipe(plant))

  /** The rabbit gets one carrot, and dances for it. */
  const feed = ({ id }: Guest, carrot: Plant) => {
    onEat(carrot)
    nibbled.current = true
    busy.current.set(id, performance.now() + EATS_MS + DANCES_MS)
    setEater(id)
    for (const ms of [200, 620, 1040]) later(() => sfx.munch(), ms)
    later(() => {
      setEater(null)
      show.trick(id, 'rabbit')
      for (const [i, step] of [1, 3, 5, 8, 5, 8].entries()) later(() => sfx.tinkle(step), i * 260)
      onSay(GARDEN_SAYS.rabbit)
    }, EATS_MS)
  }

  /** She has tapped one of them. False if it has its paws full already. */
  const play = (guest: Guest): boolean => {
    const { id, animal } = guest
    if (isBusy(id)) return false
    const carrot = animal === 'rabbit' ? ripeCarrots()[0] : undefined
    if (carrot) {
      feed(guest, carrot)
      return true
    }
    busy.current.set(id, performance.now() + trickMs(animal) + 900)
    show.trick(id, animal)
    if (animal === 'bird') for (const [i, step] of [7, 10, 8].entries()) later(() => sfx.chime(step), i * 170)
    else SOUNDS[animal]()
    onName(ANIMAL_NAMES[animal])
    return true
  }

  const stroll = useRef(() => {})
  useEffect(() => {
    stroll.current = () => {
      const held = now.current.filter(({ id }) => isBusy(id)).map(({ id }) => id)
      visit(strolled(now.current, latest.current, { next: ++next.current, busy: held, still: calm() }, Math.random))
      // Where there are some, the rabbit helps itself to one: once in a visit, and never to the last.
      const rabbit = now.current.find(({ animal, leaving }) => animal === 'rabbit' && !leaving)
      waited.current = rabbit ? waited.current + 1 : 0
      const carrots = ripeCarrots()
      if (rabbit && !nibbled.current && waited.current > PATIENT && carrots.length > 1) feed(rabbit, carrots[0])
    }
  })
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState !== 'hidden' && stroll.current(), STROLL_MS)
    return () => clearInterval(timer)
  }, [])
  // Whoever sat on what has just been picked flies on.
  useEffect(() => {
    const all = settled(now.current, garden, Math.random)
    if (all !== now.current) visit(all)
  }, [garden, visit])

  return { guests, eater, play, byId: (id: number | null) => now.current.find((guest) => guest.id === id) }
}
