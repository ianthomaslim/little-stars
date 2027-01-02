/**
 * node plan.mjs <plan.json> [thousand letters] [all] : decides what to read out.
 *
 * It plays the games' own code to hear everything they can say (src/said), and chooses the pieces to record: all
 * that are needed to say everything, and then as many whole sentences as there is room for, the most heard first.
 * Every piece is cut out of a sentence that is really said, so the plan is a list of sentences to read, and where to
 * cut them.
 *
 * With recordings there already, only what they cannot say is planned, to be added to them, and what they can only
 * say in pieces although it is heard often: words that were read for other sentences never join up quite smoothly.
 * "all" starts afresh.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { idOfPart } from './cut.mjs'
import { split } from './split.mjs'

const [out, budget = '600', all] = process.argv.slice(2)
/** Rounds of every level that are listened to. */
const ROUNDS = Number(process.env.ROUNDS ?? 150)
const root = fileURLToPath(new URL('../../../', import.meta.url))
const server = await createServer({
  root,
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
})
const load = (path) => server.ssrLoadModule(path)
const { said } = await load('/src/said/rounds.ts')
const { HEARD_WHOLE } = await load('/src/said/whole.ts')
const { aloud, clausesOf, pieceName, piecesFor } = await load('/src/lib/pieces.ts')
const { EMOJI_IDS, emojiName, emojiPlural } = await load('/src/data/emoji.ts')
const { PAGES } = await load('/src/paint/pages.ts')
const { PLACES } = await load('/src/data/places.ts')
const { COLOR_IDS, SHAPE_IDS } = await load('/src/data/shapes.ts')
const { PLAYER_NAME } = await load('/src/lib/store.ts')
const recorded = JSON.parse(readFileSync(new URL('../../../src/assets/speech/contents.json', import.meta.url)))
const have = new Set(
  all === 'all'
    ? []
    : recorded.packs.flatMap(({ pieces }) => pieces.map(([id]) => id.replaceAll('{name}', PLAYER_NAME))),
)
const has = (id) => have.has(id)
const heardIn = said(ROUNDS)
// A few more rounds, the ones src/lib/recorded.test.ts listens to, so that nothing in them is left out.
for (const [text, times] of said(2, 900)) heardIn.set(text, (heardIn.get(text) ?? 0) + times)

const MARK = { o: '', c: ',', f: '.', q: '?' }
const sentencesOf = (text) => (aloud(text).match(/[^.!?]+[.!?]*/g) ?? []).filter((one) => /[a-z0-9]/i.test(one))
const clausesIn = (sentence) =>
  clausesOf(sentence.trim()).map(({ words, end }) => ({ words, end, key: `${pieceName(words)}|${end}` }))
/** In how many pieces a clause is said now, and how often it is heard. */
const now = new Map()
for (const [text, times] of heardIn)
  for (const sentence of sentencesOf(text))
    for (const { words, end, key } of clausesIn(sentence)) {
      const known = now.get(key)
      if (known) known.times += times
      else now.set(key, { times, pieces: piecesFor(`${words.join(' ')}${MARK[end]}`, has)?.length ?? 0 })
    }
const unbroken = new Set(HEARD_WHOLE.flatMap((text) => sentencesOf(text).flatMap(clausesIn)).map(({ key }) => key))
/** Joined, and heard in every round or so; or in many pieces, and heard now and then; or never to be joined. */
const choppy = new Set(
  [...now]
    .filter(
      ([key, { times, pieces }]) => pieces > 1 && (unbroken.has(key) || times >= (pieces > 3 ? ROUNDS / 25 : ROUNDS)),
    )
    .map(([key]) => key),
)
const isChoppy = (text) => sentencesOf(text).some((sentence) => clausesIn(sentence).some(({ key }) => choppy.has(key)))
const texts = new Map([...heardIn].filter(([text]) => !piecesFor(text, has) || isChoppy(text)))
await server.close()
console.log(`${choppy.size} clauses are heard often, but in pieces`)
if (texts.size === 0) throw Error('nothing to add: everything the games say has been recorded')

// The words that change from one sentence to the next: a cut goes on either side of them.
const things = new Set([
  ...EMOJI_IDS.flatMap((id) => [emojiName(id), emojiPlural(id)]),
  ...PAGES.map((page) => page.name),
  ...Object.values(PLACES).map((place) => place.name),
])
const colours = new Set([...COLOR_IDS, 'orange'])
const shapes = new Set(SHAPE_IDS.flatMap((shape) => [shape, `${shape}s`]))
const isNumber = (word) => /^\d+$/.test(word ?? '')

/** How many words from here on belong to something that changes, or 0. */
function changing(words, i) {
  const [word, after, third] = words.slice(i, i + 3)
  if (/^(past|to)$/.test(after ?? '') && isNumber(third) && (isNumber(word) || /^(half|quarter)$/.test(word))) return 3
  if (isNumber(word) && after === "o'clock") return 2
  const article = /^(a|an|the)$/i.test(word) && i + 1 < words.length ? 1 : 0
  for (let k = Math.min(4, words.length - i - article); k > 0; k--) {
    if (things.has(words.slice(i + article, i + article + k).join(' '))) return article + k
  }
  if (colours.has(word)) return shapes.has(after) || things.has(after) ? 2 : 1
  if (shapes.has(word) || isNumber(word)) return 1
  // A letter's name, but not "I am" and not "A cat".
  if (!/^[A-Z]$/.test(word) || word === 'I') return 0
  return word === 'A' && i === 0 && words.length > 1 && !/^(is|starts|comes|and)$/.test(after) ? 0 : 1
}

/** The smallest parts a clause is cut into, each as [from, to]. */
function atomsOf(clauseWords) {
  const words = pieceName(clauseWords).split(' ')
  const cuts = []
  let fixed = 0
  for (let i = 0; i < words.length;) {
    const count = changing(words, i)
    if (count === 0) {
      i++
      continue
    }
    if (i > fixed) cuts.push([fixed, i])
    cuts.push([i, i + count])
    fixed = i += count
  }
  if (fixed < words.length) cuts.push([fixed, words.length])
  return cuts
}

const clauses = new Map()
const sentences = new Map()
for (const [text, times] of texts) {
  for (const sentence of sentencesOf(text)) {
    const keys = clausesIn(sentence).map(({ words, end, key }) => {
      const whole = choppy.has(key)
      const known = !whole && piecesFor(`${words.join(' ')}${MARK[end]}`, has) !== null
      const cuts = () => (known || whole ? [[0, words.length]] : atomsOf(words))
      const clause = clauses.get(key) ?? { words, end, known, times: 0, atoms: cuts(), parts: cuts() }
      clause.times += times
      clauses.set(key, clause)
      // The same clause may be written "three" in one sentence and "3" in another.
      return { key, words }
    })
    sentences.set(sentence.trim(), keys)
  }
}
const idOf = (clause, [from, to]) =>
  `${pieceName(clause.words.slice(from, to))}|${to === clause.words.length ? clause.end : 'o'}`
/** What a piece costs: its letters, and a little for being one more. */
const costOf = (id) => id.length + 3

/** What has to be recorded for these cuts: not what is there already. */
const fresh = (clause, cuts) => (clause.known ? [] : cuts.map((cut) => idOf(clause, cut)).filter((id) => !has(id)))
const pieces = new Set([...clauses.values()].flatMap((clause) => fresh(clause, clause.atoms)))
let letters = [...pieces].reduce((sum, id) => sum + costOf(id), 0)
function report(when) {
  const all = [...clauses.values()]
  const heard = all.reduce((sum, clause) => sum + clause.times, 0)
  const whole = all.reduce((sum, clause) => sum + (clause.parts.length === 1 ? clause.times : 0), 0)
  const joins = all.reduce((sum, clause) => sum + (clause.parts.length - 1) * clause.times, 0)
  console.log(
    `${when}: ${pieces.size} pieces, ${(letters / 1000).toFixed(0)} thousand letters, ` +
      `${((whole / heard) * 100).toFixed(0)}% heard whole, ${(joins / heard).toFixed(2)} joins to a clause`,
  )
}
console.log(`${texts.size} texts, ${sentences.size} sentences, ${clauses.size} clauses`)
report('what is needed')

// Longer pieces, those first that take away the most joins for their letters.
for (let round = 0; round < 400; round++) {
  const gains = new Map()
  for (const clause of clauses.values()) {
    const { parts, times } = clause
    for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const id = idOf(clause, [parts[i][0], parts[j][1]])
        const gain = gains.get(id) ?? { win: 0, cost: pieces.has(id) || has(id) ? 0.1 : costOf(id) }
        gain.win += (j - i) * times * (i === 0 && j === parts.length - 1 ? 1.4 : 1)
        gains.set(id, gain)
      }
    }
  }
  const best = [...gains].sort(([, a], [, b]) => b.win / b.cost - a.win / a.cost).slice(0, 250)
  const taken = new Set()
  for (const [id, { cost }] of best) {
    if (letters + cost > Number(budget) * 1000) continue
    taken.add(id)
    if (pieces.has(id) || has(id)) continue
    pieces.add(id)
    letters += costOf(id)
  }
  if (taken.size === 0) break
  for (const clause of clauses.values()) {
    const { parts } = clause
    for (let i = 0; i < parts.length; i++) {
      for (let j = parts.length - 1; j > i; j--) {
        const run = [parts[i][0], parts[j][1]]
        if (!taken.has(idOf(clause, run))) continue
        parts.splice(i, j - i + 1, run)
        break
      }
    }
  }
}
// Some of what was chosen on the way was swallowed by something longer.
pieces.clear()
for (const clause of clauses.values())
  for (const id of fresh(clause, [...clause.atoms, ...clause.parts])) pieces.add(id)
letters = [...pieces].reduce((sum, id) => sum + costOf(id), 0)
report('planned')

// The sentences to read, each cut one way or the other, those first that give the most new pieces for their length.
const missing = new Set(pieces)
const ways = [...sentences].flatMap(([text, keys]) =>
  ['parts', 'atoms'].map((way) => ({
    text,
    clauses: keys.map(({ key, words }) => {
      const clause = clauses.get(key)
      return { words, cuts: clause[way], ids: clause[way].map((cut) => idOf(clause, cut)) }
    }),
  })),
)
const worth = (way) => {
  const gained = new Set(way.clauses.flatMap(({ ids }) => ids).filter((id) => missing.has(id)))
  return gained.size / (way.text.length + 12)
}
const plan = []
let queue = ways.map((way) => ({ way, value: worth(way) }))
while (missing.size > 0) {
  queue = queue.filter(({ value }) => value > 0).sort((a, b) => b.value - a.value)
  if (queue.length === 0) break
  const enough = queue[0].value * 0.8
  const later = []
  for (const { way } of queue) {
    const value = worth(way)
    if (value < enough) {
      later.push({ way, value })
      continue
    }
    plan.push({ text: way.text, clauses: way.clauses.map(({ words, cuts }) => ({ words, cuts })) })
    for (const { ids } of way.clauses) for (const id of ids) missing.delete(id)
  }
  queue = later
}
if (missing.size > 0) throw Error(`no sentence for: ${[...missing].slice(0, 10).join(', ')}`)
// Every piece has to come out under its own name when these sentences are cut.
const cut = new Set(plan.flatMap((entry) => split(entry).map((part, i, all) => idOfPart(part, i === all.length - 1))))
const lost = [...pieces].filter((id) => !cut.has(id))
if (lost.length > 0) throw Error(`cannot be cut: ${lost.slice(0, 10).join(', ')}`)
console.log(`${plan.length} sentences to read, ${plan.reduce((sum, { text }) => sum + text.length, 0)} letters`)
writeFileSync(out, JSON.stringify({ name: PLAYER_NAME, adding: have.size > 0, pieces: [...pieces], plan }))
process.exit(0)
