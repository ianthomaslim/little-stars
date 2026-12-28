/**
 * Everything the app remembers: the child's name, settings, progress and
 * stickers. It all lives on this device (localStorage); nothing is sent
 * anywhere. A grown-up can save a copy as a file (see backup.ts).
 */
import { useSyncExternalStore } from 'react'
import type { EmojiId } from '../data/emoji'
import { ALWAYS_OPEN, GAME_IDS, HOME_PAGES, MAX_LEVEL, PATH, START_LEVEL, type GameId } from '../data/games'
import { PLACE_IDS, PLACES, stickersToOpen, type PlaceId } from '../data/places'
import { STICKERS } from '../data/stickers'
import { afterAnswer, weightOf } from './adapt'
import { pick, type Rng } from './random'
import { readScenes, type Placed, type Scenes } from './scene'

export type VoiceLang = 'en-US' | 'en-GB' | 'en-AU' | 'en-IN'

/** How a picture is coloured in: freely with a finger, or a whole part at a tap. */
export type Colouring = 'brush' | 'fill'

export type GameProgress = {
  /** Current level. Level 1 is the easiest; new players start a little above it. */
  level: number
  rounds: number
  /** Rounds played well enough to win their sticker. The first one opens the next game. */
  wins: number
  /** Questions answered, and how many were right on the first try. */
  asked: number
  firstTry: number
  /** When the game was last played (ms since epoch), 0 if never. */
  last: number
}

export type ItemStat = {
  seen: number
  missed: number
  /** How shaky it is, 0 to 1, with the latest answers counting most (see adapt.ts). Missing in older saves. */
  shaky?: number
}

export type Save = {
  v: 2
  profile: { name: string }
  settings: {
    voice: boolean
    sfx: boolean
    lang: VoiceLang
    /** The name of the device voice a grown-up chose; empty to let the app choose. */
    voiceName: string
    /** Minutes of play before a "time for a break" screen; 0 turns it off. */
    breakMins: number
    /** The tool last used on a picture to colour, so it is still in hand next time. */
    colouring: Colouring
    /** True when a grown-up has opened every game; otherwise they open one after another. */
    allOpen: boolean
    /** The page of the home screen last looked at (0 is the first). */
    homePage: number
  }
  games: Record<GameId, GameProgress>
  /** How each letter, number, sum and so on has gone, e.g. "L:B" or "n:7". */
  items: Record<string, ItemStat>
  /** How many times each kind of task has been walked through ("show me how"), e.g. "count" or "memory". */
  guides: Record<string, number>
  /** Sticker ids, in the order they were won. */
  stickers: EmojiId[]
  /** What she has made with them. */
  scenes: Scenes
  stars: number
  tracing: {
    /** Where the next set starts in each sequence. */
    numbers: number
    upper: number
    lower: number
    hanzi: number
    /** How many times each shape or letter has been traced. */
    traced: Record<string, number>
  }
  /** The last copy a grown-up saved: when (ms since epoch, 0 for never), and how many rounds had been played by then. */
  copied: { at: number; rounds: number }
}

/** The storage key has kept its first name so that earlier saves still load; `v` inside says which layout it is. */
const KEY = 'little-stars/v1'

function freshGames(): Record<GameId, GameProgress> {
  const games = {} as Record<GameId, GameProgress>
  for (const id of GAME_IDS) games[id] = { level: START_LEVEL[id], rounds: 0, wins: 0, asked: 0, firstTry: 0, last: 0 }
  return games
}

export function defaultSave(): Save {
  return {
    v: 2,
    profile: { name: '' },
    settings: {
      voice: true,
      sfx: true,
      lang: 'en-GB',
      voiceName: '',
      breakMins: 0,
      colouring: 'brush',
      allOpen: false,
      homePage: 0,
    },
    games: freshGames(),
    items: {},
    guides: {},
    stickers: [],
    scenes: {},
    stars: 0,
    tracing: { numbers: 0, upper: 0, lower: 0, hanzi: 0, traced: {} },
    copied: { at: 0, rounds: 0 },
  }
}

const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0

/** What was stored, where it is the kind of thing it should be; the starting value for the rest. */
function readLike<T extends object>(base: T, raw: unknown): T {
  const out = { ...base }
  if (!raw || typeof raw !== 'object') return out
  for (const key of Object.keys(base) as (keyof T & string)[]) {
    const value = (raw as Record<string, unknown>)[key]
    if (typeof base[key] === 'number' ? isCount(value) : typeof value === typeof base[key])
      out[key] = value as T[typeof key]
  }
  return out
}

/** How often each thing happened; anything that is not a number is left out. */
function readCounts(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {}
  return Object.fromEntries(Object.entries(raw).filter((entry): entry is [string, number] => isCount(entry[1])))
}

function clampLevel(game: GameId, level: unknown): number {
  const n = typeof level === 'number' && Number.isFinite(level) ? Math.round(level) : START_LEVEL[game]
  return Math.min(MAX_LEVEL[game], Math.max(1, n))
}

/** The results that make sense; anything else in a damaged save is left out. */
function readItems(raw: unknown): Record<string, ItemStat> {
  if (!raw || typeof raw !== 'object') return {}
  const items: Record<string, ItemStat> = {}
  for (const [key, stat] of Object.entries(raw as Record<string, Partial<ItemStat> | null>)) {
    if (!stat || !isCount(stat.seen) || !isCount(stat.missed)) continue
    items[key] = { seen: stat.seen, missed: Math.min(stat.missed, stat.seen) }
    if (isCount(stat.shaky)) items[key].shaky = Math.min(1, stat.shaky)
  }
  return items
}

/** Fills in anything missing so an older or damaged save still loads. */
export function normalise(raw: unknown): Save {
  const base = defaultSave()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<Omit<Save, 'v'>> & { v?: number }
  // The levels were reworked after the first layout, so an old level number no
  // longer means the same thing: keep the play history and start from the new starting levels.
  const sameLevels = r.v === 2
  const games = freshGames()
  for (const id of GAME_IDS) {
    const g = r.games?.[id]
    if (g && typeof g === 'object') {
      games[id] = { ...readLike(games[id], g), level: sameLevels ? clampLevel(id, g.level) : START_LEVEL[id] }
      // Wins were not counted at first: a game she has played counts as won, so nothing she had is locked away.
      if (typeof g.wins !== 'number') games[id].wins = games[id].rounds > 0 ? 1 : 0
    }
  }
  const known = new Set<string>(STICKERS)
  const isSticker = (s: unknown): s is EmojiId => typeof s === 'string' && known.has(s)
  const stickers = Array.isArray(r.stickers) ? [...new Set(r.stickers.filter(isSticker))] : []
  return {
    v: 2,
    profile: readLike(base.profile, r.profile),
    settings: readLike(base.settings, r.settings),
    games,
    items: readItems(r.items),
    guides: readCounts(r.guides),
    stickers,
    scenes: readScenes(r.scenes, stickers),
    stars: typeof r.stars === 'number' && r.stars > 0 ? Math.floor(r.stars) : 0,
    tracing: { ...readLike(base.tracing, r.tracing), traced: readCounts(r.tracing?.traced) },
    copied: readLike(base.copied, r.copied),
  }
}

function load(): Save {
  try {
    const text = localStorage.getItem(KEY)
    return text ? normalise(JSON.parse(text)) : defaultSave()
  } catch {
    // Storage blocked or the save is unreadable: start fresh, in memory.
    return defaultSave()
  }
}

let state: Save = load()
const listeners = new Set<() => void>()

function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked: keep playing with what is in memory.
  }
}

export function getState(): Save {
  return state
}

/** Who the app is made for. Another name can be typed in the grown-ups' area. */
export const PLAYER_NAME = 'Kelly'

/** The name said in greetings and traced in Trace & Write: the one typed in, or else the one the app is made for. */
export function playerName(save: Save): string {
  return save.profile.name.trim() || PLAYER_NAME
}

export function setState(update: (s: Save) => Save): void {
  state = update(state)
  persist()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Read a slice of the save. The selector must return a stored value, not a new object. */
export function useStore<T>(selector: (s: Save) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

// ---------------------------------------------------------------- actions

export function setName(name: string): void {
  const clean = name.replace(/\s+/g, ' ').trimStart().slice(0, 20)
  setState((s) => ({ ...s, profile: { ...s.profile, name: clean } }))
}

export function setSetting<K extends keyof Save['settings']>(key: K, value: Save['settings'][K]): void {
  setState((s) => ({ ...s, settings: { ...s.settings, [key]: value } }))
}

export function setLevel(game: GameId, level: number): void {
  setState((s) => ({
    ...s,
    games: { ...s.games, [game]: { ...s.games[game], level: clampLevel(game, level) } },
  }))
}

export const placeOpen = (save: Save, place: PlaceId): boolean =>
  stickersToOpen(place, save.stickers.length, save.settings.allOpen) === 0

/** The place that the sticker just won has opened. */
export const placeJustOpened = (save: Save): PlaceId | null =>
  (!save.settings.allOpen && PLACE_IDS.find((id) => PLACES[id].opens === save.stickers.length)) || null

export function setScene(place: PlaceId, placed: Placed[]): void {
  setState((s) => ({ ...s, scenes: { ...s.scenes, [place]: placed } }))
}

/** Notes whether something was right first time. Things with no key are not followed. */
export function recordItem(key: string | undefined, missed: boolean): void {
  if (!key) return
  setState((s) => ({ ...s, items: { ...s.items, [key]: afterAnswer(s.items[key], missed) } }))
}

/**
 * The game to win a round of before this one opens, or null when it is open.
 * Games open one after another along the path; one she has already played
 * stays open, and painting always is.
 */
export function lockedBy(save: Save, game: GameId): GameId | null {
  if (save.settings.allOpen || ALWAYS_OPEN.includes(game) || save.games[game].rounds > 0) return null
  const at = PATH.indexOf(game)
  if (at <= 0 || save.games[PATH[at - 1]].wins > 0) return null
  // Send her to the game to win next on the way here: the nearest one before it that is open.
  return lockedBy(save, PATH[at - 1]) ?? PATH[at - 1]
}

/** The next game to win on the path: the first one that is open and has no win yet. */
export function nextToWin(save: Save): GameId | null {
  return PATH.find((id) => save.games[id].wins === 0 && lockedBy(save, id) === null) ?? null
}

/**
 * How many pages of the home screen she has reached: up to the page of the
 * furthest game that is open. The pages after that are not shown yet.
 */
export function pagesReached(save: Save): number {
  for (let page = HOME_PAGES.length - 1; page > 0; page--) {
    if (HOME_PAGES[page].some((id) => !ALWAYS_OPEN.includes(id) && lockedBy(save, id) === null)) return page + 1
  }
  return 1
}

/** The page of the home screen a game is on (painting is on all of them: the first). */
export function homePageOf(game: GameId): number {
  return Math.max(
    0,
    HOME_PAGES.findIndex((ids) => ids.includes(game)),
  )
}

/** True until this kind of task has been walked through once. */
export function needsGuide(kind: string): boolean {
  return !state.guides[kind]
}

export function markGuided(kind: string): void {
  setState((s) => ({ ...s, guides: { ...s.guides, [kind]: (s.guides[kind] ?? 0) + 1 } }))
}

/**
 * How strongly to favour something when choosing what to ask next: what is
 * new to her a little, and what has been shaky lately a lot.
 */
export function itemWeight(key: string): number {
  return weightOf(state.items[key])
}

export type RoundOutcome = 'up' | 'same' | 'down'

export type RoundResult = {
  /** Questions (or pairs, or shapes) in the round and how many went right first time. */
  asked: number
  firstTry: number
  /** Stars to add to her total. */
  stars: number
  outcome: RoundOutcome
  /** False when the round was tapped through rather than worked out: it wins no sticker. */
  earned?: boolean
}

export type RoundReward = {
  stars: number
  /** False when the round was tapped through rather than worked out. */
  earned: boolean
  /** The sticker won, or null when none was earned or the book is full. */
  sticker: EmojiId | null
  levelBefore: number
  levelAfter: number
  /** The game this round opened, if it opened one. */
  opened: GameId | null
}

/** Level changes for the quiz games: mostly right moves up, mostly stuck moves down. */
export function outcomeFor(asked: number, firstTry: number): RoundOutcome {
  if (asked <= 0) return 'same'
  const ratio = firstTry / asked
  if (ratio >= 0.8) return 'up'
  if (ratio <= 0.34) return 'down'
  return 'same'
}

export function finishRound(game: GameId, result: RoundResult, rng: Rng = Math.random): RoundReward {
  const before = state.games[game]
  const earned = result.earned !== false
  // A round that wins no sticker was a hard one, so the next is a little easier:
  // that way a game cannot stay just out of reach, with the one after it shut.
  const step = !earned || result.outcome === 'down' ? -1 : result.outcome === 'up' ? 1 : 0
  const levelAfter = clampLevel(game, before.level + step)
  const missing = STICKERS.filter((id) => !state.stickers.includes(id))
  const sticker = earned && missing.length > 0 ? pick(rng, missing) : null
  const lockedBefore = PATH.filter((id) => lockedBy(state, id) !== null)
  setState((s) => ({
    ...s,
    stars: s.stars + result.stars,
    stickers: sticker ? [...s.stickers, sticker] : s.stickers,
    games: {
      ...s.games,
      [game]: {
        level: levelAfter,
        rounds: before.rounds + 1,
        wins: (before.wins ?? 0) + (earned ? 1 : 0),
        asked: before.asked + result.asked,
        firstTry: before.firstTry + result.firstTry,
        last: Date.now(),
      },
    },
  }))
  const opened = lockedBefore.find((id) => lockedBy(state, id) === null) ?? null
  // The home screen turns to the page of a game that has just opened.
  if (opened && homePageOf(opened) !== state.settings.homePage) {
    const page = homePageOf(opened)
    setState((s) => ({ ...s, settings: { ...s.settings, homePage: page } }))
  }
  return { stars: result.stars, earned, sticker, levelBefore: before.level, levelAfter, opened }
}

export type TracingSequence = 'numbers' | 'upper' | 'lower' | 'hanzi'

export function recordTraced(glyph: string): void {
  setState((s) => ({
    ...s,
    tracing: { ...s.tracing, traced: { ...s.tracing.traced, [glyph]: (s.tracing.traced[glyph] ?? 0) + 1 } },
  }))
}

export function setTracingPosition(sequence: TracingSequence, position: number): void {
  setState((s) => ({ ...s, tracing: { ...s.tracing, [sequence]: position } }))
}

/** Rounds played in all the games together. */
export function roundsPlayed(save: Save): number {
  return GAME_IDS.reduce((sum, id) => sum + save.games[id].rounds, 0)
}

/** Rounds that only this device knows about: played since the last copy was saved. */
export function roundsAtRisk(save: Save): number {
  return Math.max(0, roundsPlayed(save) - save.copied.rounds)
}

/** This many rounds since the last copy (a week or two of play), and the grown-ups' button wears a dot. */
export const COPY_AFTER = 60
/** The first copy is asked for sooner. */
export const FIRST_COPY_AFTER = 20

export function copyDue(save: Save): boolean {
  return roundsAtRisk(save) >= (save.copied.at > 0 ? COPY_AFTER : FIRST_COPY_AFTER)
}

/** Clears progress, stickers (and the scenes made with them) and stars. The name and settings stay. */
export function resetProgress(): void {
  setState((s) => ({ ...defaultSave(), profile: s.profile, settings: s.settings }))
}
