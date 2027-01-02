/**
 * Sail the Islands: she is the captain of a little boat among the islands of Indonesia, and everything is said in
 * Bahasa Indonesia. First the islands by name, then animals that want to go home, houses and food and music and where
 * they are from, two stops one after the other, the points of the compass, and at last a letter that she reads herself.
 *
 * Wherever the boat comes to, somebody says what this island is called: the wrong one is worth a visit, too.
 */
import {
  ARAH,
  ARAH_IDS,
  akuSiapa,
  arahDi,
  asalnya,
  ayoKe,
  berlayarKe,
  HARTA_IDS,
  iniApa,
  iniPulau,
  isWarga,
  jugaDi,
  KATA_KAPTEN,
  KATA_TAMU,
  laluKe,
  mulaMula,
  PULAU,
  PULAU_IDS,
  pulauOf,
  rumahkuDi,
  sampaiDi,
  TUAN_RUMAH,
  WARGA_IDS,
  type Arah,
  type Muatan,
  type PulauId,
  type Ucapan,
  type WargaId,
} from '../data/nusantara'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, shuffle, type Rng } from '../lib/random'

export const LEVELS = 10
const VOYAGES = 5

/** In the order of the levels. */
export const KINDS = ['tiga', 'lima', 'semua', 'pulang', 'bentuk', 'harta', 'dua', 'arah', 'asal', 'baca'] as const
export type Kind = (typeof KINDS)[number]

export type Voyage = {
  kind: Kind
  key: string
  /** The first of a kind is done together. */
  guide: string
  /** Where the boat is to go: one island, or two in this order. */
  to: PulauId[]
  /** What is brought there, or what is found there: one for each island. */
  cargo: Muatan[]
  /** It sails along from the beginning, and is not only found on arrival. */
  aboard: boolean
  /** What is asked, one after the other. */
  asks: Ucapan[]
  /** What is written at the top. */
  text: string
  /** baca: what stands in the letter, and nobody reads it out unless she taps the speaker. */
  letter?: Ucapan
  arah?: Arah
  /** The islands that can be sailed to. The others lie there in a paler green. */
  open: readonly PulauId[]
  /** The names of the islands stand on the map. */
  signs: boolean
}

const bare = (text: string): Ucapan => ({ text })
const guest = (text: string): Ucapan => ({ text, who: 'guest' })
const keyOf = (what: string) => `pulau:${what}`

const BIG: readonly PulauId[] = ['sumatra', 'kalimantan', 'papua']
const MORE: readonly PulauId[] = ['sumatra', 'jawa', 'kalimantan', 'sulawesi', 'papua']
const MUATAN: readonly Muatan[] = [...WARGA_IDS, ...HARTA_IDS]

// ------------------------------------------------------------ the compass

/** The western and the eastern half of the map: on a tall screen they lie below one another, and east is not right any more. */
const HALVES: readonly (readonly PulauId[])[] = [
  ['sumatra', 'jawa', 'bali', 'kalimantan'],
  ['sulawesi', 'nusa', 'maluku', 'papua'],
]
/** How far off the straight line an island lies, seen from another: 0 is straight that way, 180 is right behind. */
export function offCourse(from: PulauId, arah: Arah, to: PulauId): number {
  const [[ax, ay], [bx, by]] = [PULAU[from].sign, PULAU[to].sign]
  const [dx, dy] = [bx - ax, by - ay]
  const along = (dx * ARAH[arah].dx + dy * ARAH[arah].dy) / Math.hypot(dx, dy)
  return (Math.acos(Math.min(1, Math.max(-1, along))) * 180) / Math.PI
}
const STRAIGHT = 35
const ASIDE = 55

/** From here in this direction: the island that is meant, and those that are clearly somewhere else. */
export type Course = { from: PulauId; arah: Arah; to: PulauId; open: PulauId[] }
export const COURSES: readonly Course[] = HALVES.flatMap((half) =>
  half.flatMap((from) =>
    ARAH_IDS.flatMap((arah) => {
      const others = half.filter((id) => id !== from)
      const aside = others.filter((id) => offCourse(from, arah, id) >= ASIDE)
      return others
        .filter((to) => offCourse(from, arah, to) <= STRAIGHT)
        .map((to) => ({ from, arah, to, open: [to, ...aside] }))
        .filter(({ open }) => open.length >= 2)
    }),
  ),
)

/** One course after the other, each from where the last one ended, and every direction at least once. */
function coursesFor(rng: Rng, weigh: Weigh): Course[] {
  let best: Course[] = []
  let most = -1
  const hard = (arah: Arah) => isShaky(weigh(keyOf(`arah-${arah}`)))
  for (let tries = 0; tries < 160; tries++) {
    const first = pick(rng, COURSES)
    const round = [first]
    while (round.length < VOYAGES) {
      const last = round[round.length - 1]
      const next = COURSES.filter(({ from, to }) => from === last.to && to !== last.from)
      const on = next.length > 0 ? next : COURSES.filter(({ from }) => from === last.to)
      if (on.length === 0) break
      round.push(pick(rng, on))
    }
    if (round.length < VOYAGES) continue
    const points =
      new Set(round.map(({ arah }) => arah)).size * 3 +
      new Set(round.map(({ to }) => to)).size +
      // What she finds hard comes, and not as the very first.
      (round.some(({ arah }, i) => i > 0 && hard(arah)) ? 20 : 0) -
      (hard(round[0].arah) ? 20 : 0)
    if (points > most) [best, most] = [round, points]
  }
  return best
}

// ------------------------------------------------------------ what is asked

/** Something from this island, and if it can be helped nothing that has been found in this round or before. */
function findOn(rng: Rng, id: PulauId, seen: Set<Muatan>, known: ReadonlySet<string>): Muatan {
  const all = MUATAN.filter((one) => pulauOf(one) === id)
  const fresh = all.filter((one) => !seen.has(one))
  const unknown = fresh.filter((one) => !known.has(one))
  const one = pick(rng, unknown.length > 0 ? unknown : fresh.length > 0 ? fresh : all)
  seen.add(one)
  return one
}

/** The same things in another order, so that no two voyages running go to the same island. */
function apart<T>(items: readonly T[], where: (item: T) => PulauId): T[] {
  const rest = [...items]
  const round: T[] = []
  while (rest.length > 0) {
    const last = round.length > 0 ? where(round[round.length - 1]) : null
    const many = (item: T) => rest.filter((other) => where(other) === where(item)).length
    const can = rest.filter((item) => where(item) !== last)
    // Whatever there is most of goes first, or two of it are left over for the end.
    const next = can.find((item) => many(item) * 2 > rest.length) ?? can[0] ?? rest[0]
    rest.splice(rest.indexOf(next), 1)
    round.push(next)
  }
  return round
}

/** Five of them, as many islands as can be, and nothing that she finds hard as the very first. */
function fiveOf<T>(rng: Rng, from: readonly T[], key: (item: T) => string, where: (item: T) => PulauId, weigh: Weigh) {
  const weight = (item: T) => weigh(keyOf(key(item)))
  let best: T[] = []
  let most = -Infinity
  for (let tries = 0; tries < 12; tries++) {
    const round = apart(chooseRound(rng, from, weight, VOYAGES), where)
    const points = new Set(round.map(where)).size - (isShaky(weight(round[0])) ? 10 : 0)
    if (points > most) [best, most] = [round, points]
  }
  return best
}
const itself = (id: PulauId): PulauId => id

const sayWho = (one: Muatan): Ucapan => (isWarga(one) ? guest(akuSiapa(one)) : bare(iniApa(one)))
const homeOf = (one: WargaId): Ucapan => guest(rumahkuDi(pulauOf(one)))

/** `known` is what is in her passport already: on the way she finds what is not. */
export function makePulauRound(
  level: number,
  rng: Rng = Math.random,
  weigh: Weigh = evenly,
  known: ReadonlySet<string> = new Set(),
): Voyage[] {
  const kind = KINDS[Math.min(LEVELS, Math.max(1, level)) - 1]
  const seen = new Set<Muatan>()
  const found = (id: PulauId) => findOn(rng, id, seen, known)
  const base = { kind, guide: `pulau-${kind}`, aboard: false, open: PULAU_IDS, signs: false }

  switch (kind) {
    case 'tiga':
    case 'lima':
    case 'semua': {
      const open = kind === 'tiga' ? BIG : kind === 'lima' ? MORE : PULAU_IDS
      return fiveOf(rng, open, itself, itself, weigh).map((id) => ({
        ...base,
        guide: 'pulau',
        key: keyOf(id),
        to: [id],
        cargo: [found(id)],
        asks: [bare(ayoKe(id))],
        text: ayoKe(id),
        open,
      }))
    }
    case 'pulang':
      return fiveOf(rng, WARGA_IDS, (one) => `rumah-${one}`, pulauOf, weigh).map((who) => {
        const asks = [sayWho(who), homeOf(who as WargaId)]
        return {
          ...base,
          key: keyOf(`rumah-${who}`),
          to: [pulauOf(who)],
          cargo: [who],
          aboard: true,
          asks,
          text: asks.map(({ text }) => text).join(' '),
          signs: true,
        }
      })
    case 'bentuk':
      return fiveOf(rng, WARGA_IDS, (one) => `bentuk-${pulauOf(one)}`, pulauOf, weigh).map((who) => ({
        ...base,
        key: keyOf(`bentuk-${pulauOf(who)}`),
        to: [pulauOf(who)],
        cargo: [who],
        aboard: true,
        asks: [sayWho(who), guest(KATA_TAMU.gambar)],
        text: KATA_TAMU.gambar,
      }))
    case 'harta':
      return fiveOf(rng, HARTA_IDS, (one) => `harta-${one}`, pulauOf, weigh).map((what) => {
        const asks = [sayWho(what), bare(asalnya(what as (typeof HARTA_IDS)[number]))]
        return {
          ...base,
          key: keyOf(`harta-${what}`),
          to: [pulauOf(what)],
          cargo: [what],
          aboard: true,
          asks,
          text: asks[1].text,
          signs: true,
        }
      })
    case 'dua': {
      const second = fiveOf(rng, PULAU_IDS, (id) => `dua-${id}`, itself, weigh)
      let last: PulauId | null = null
      return second.map((then) => {
        const first = pick(
          rng,
          PULAU_IDS.filter((id) => id !== then && id !== last),
        )
        last = then
        return {
          ...base,
          key: keyOf(`dua-${then}`),
          to: [first, then],
          cargo: [found(first), found(then)],
          asks: [bare(mulaMula(first)), bare(laluKe(then))],
          text: `${mulaMula(first)} ${laluKe(then)}`,
          signs: true,
        }
      })
    }
    case 'arah':
      return coursesFor(rng, weigh).map(({ arah, to, open }) => ({
        ...base,
        key: keyOf(`arah-${arah}`),
        to: [to],
        cargo: [found(to)],
        asks: [bare(berlayarKe(arah))],
        text: berlayarKe(arah),
        arah,
        open,
      }))
    case 'asal':
      return fiveOf(rng, MUATAN, (one) => `asal-${one}`, pulauOf, weigh).map((one) => {
        const home = pulauOf(one)
        const cousins = isWarga(one) ? jugaDi(one) : []
        const others = shuffle(
          rng,
          PULAU_IDS.filter((id) => id !== home && !cousins.includes(id)),
        ).slice(0, 3)
        return {
          ...base,
          key: keyOf(`asal-${one}`),
          to: [home],
          cargo: [one],
          aboard: true,
          asks: [sayWho(one), isWarga(one) ? guest(KATA_TAMU.rumah) : bare(KATA_KAPTEN.asal)],
          text: isWarga(one) ? KATA_TAMU.rumah : KATA_KAPTEN.asal,
          open: [home, ...others],
          signs: true,
        }
      })
    case 'baca':
      return fiveOf(rng, MUATAN, (one) => `baca-${one}`, pulauOf, weigh).map((one, i) => {
        const home = pulauOf(one)
        const letter = isWarga(one) ? homeOf(one) : i % 2 ? bare(ayoKe(home)) : bare(asalnya(one))
        return {
          ...base,
          key: keyOf(`baca-${one}`),
          to: [home],
          cargo: [one],
          aboard: isWarga(one),
          asks: [bare(KATA_KAPTEN.baca)],
          text: KATA_KAPTEN.baca,
          letter,
        }
      })
  }
}

/** Where the boat lies when the round begins: on the compass level in the harbour that the first course starts from. */
export const startOf = (round: readonly Voyage[]): PulauId | null => {
  const [{ arah, to, open }] = round
  if (!arah) return null
  return COURSES.find((one) => one.arah === arah && one.to === to[0] && one.open.join() === open.join())?.from ?? null
}

// ------------------------------------------------------------ what is said on the way

/** The boat has come to where it should be: where that is, and what there is to see. */
export function arrivalSays(voyage: Voyage, leg: number): Ucapan[] {
  const [id, one] = [voyage.to[leg], voyage.cargo[leg]]
  const there = bare(sampaiDi(id))
  switch (voyage.kind) {
    case 'pulang':
    case 'bentuk':
      return [there, guest(KATA_TAMU.pulang)]
    case 'harta':
      return [there]
    case 'asal':
      return [there, isWarga(one) ? homeOf(one) : bare(asalnya(one))]
    default:
      return [there, sayWho(one)]
  }
}

/** It is another island: what it is called, and who lives there. */
export function wrongSays(voyage: Voyage, id: PulauId): Ucapan[] {
  if (voyage.arah) return [bare(iniPulau(id)), bare(arahDi(voyage.arah))]
  return [bare(iniPulau(id)), guest(akuSiapa(TUAN_RUMAH[id]))]
}

/** What is asked for, in its shortest form: said again after a mistake, and when it is done together. */
export const askAgain = ({ asks, letter }: Voyage): Ucapan[] => (letter ? [letter] : asks.length > 1 ? asks : [...asks])

/** All that can be said in a voyage, so that it is ready. */
export const spokenIn = (voyage: Voyage): Ucapan[] => [
  ...voyage.asks,
  ...(voyage.letter ? [voyage.letter] : []),
  ...voyage.to.flatMap((_, leg) => arrivalSays(voyage, leg)),
  ...voyage.open.flatMap((id) => wrongSays(voyage, id)),
]

/** What something in the passport says of itself when it is tapped. */
export const passportSays = (one: Muatan): Ucapan[] =>
  isWarga(one) ? [sayWho(one), homeOf(one)] : [bare(asalnya(one))]
