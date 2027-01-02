/**
 * How a text is said, in the signs the voice was taught.
 *
 * The phonemizer (espeak) writes "aɪ" for the sound of "eye"; the voice knows it as one sign, "I", and says "fire
 * engine" and "boy" in odd halves when it is given two. The signs and most of the pronunciations here are those of
 * the makers of the voice: https://github.com/hexgrad/misaki (Apache 2.0), EN_PHONES.md and its British dictionary.
 */
import fs from 'node:fs'
import { phonemize } from 'phonemizer'

const SIGNS = [
  ['aɪ', 'I'],
  ['aʊ', 'W'],
  ['eɪ', 'A'],
  ['ɔɪ', 'Y'],
  ['əʊ', 'Q'],
  ['dʒ', 'ʤ'],
  ['tʃ', 'ʧ'],
  ['eə', 'ɛː'],
  ['iə', 'ɪə'],
  ['ɐ', 'ə'],
  ['ɚ', 'əɹ'],
  ['ʲ', 'j'],
  ['r', 'ɹ'],
  ['x', 'k'],
  ['ɬ', 'l'],
]
const signs = (phones) => SIGNS.reduce((text, [from, to]) => text.replaceAll(from, to), phones)

/**
 * Noises, which the phonemizer would spell out ("bee are are"), and words that neither it nor the dictionary gets
 * right. A noise without a vowel ("Mmm!", "Zzz!") never sounds natural in this voice: the games use words instead.
 */
const OWN = {
  brr: 'bɹˈɜːː',
  grr: 'ɡɹˈɜːː',
  awooo: 'əwˈuːː',
  atishoo: 'ətˈɪʃuː',
  atchoo: 'əʧˈuː',
  miaow: 'mɪˈW',
  baa: 'bˈɑː',
  maa: 'mˈɑː',
  'hi-ya': 'hˌIjˈɑː',
  'nee-naw': 'nˈiː nˌɔː',
  vroom: 'vɹˈuːm',
  oops: 'ˈʊps',
  ladybird: 'lˈAdibˌɜːd',
  swimsuit: 'swˈɪmsuːt',
  live: 'lˈɪv',
  lives: 'lˈɪvz',
  angklung: 'ˈaŋklʊŋ',
  nian: 'njˈɛn',
  parasaurolophus: 'pˌaɹəsɔːɹˈɒləfəs',
  uranus: 'jˈʊəɹənəs',
  congklak: 'ʧˈɒŋklak',
  batik: 'bˈatɪk',
  // Hello, all round the world.
  halo: 'hˈɑːlQ',
  ni: 'nˈiː',
  hao: 'hˈW',
  konnichiwa: 'kˌɒnɪʧˈiːwɑː',
  namaste: 'nˈaməstˌA',
  "g'day": 'ɡədˈA',
  salam: 'səlˈɑːm',
  jambo: 'ʤˈambQ',
  ciao: 'ʧˈW',
  bonjour: 'bˌɒnʒˈʊə',
  oi: 'ˈY',
  hola: 'ˈQlə',
  borobudur: 'bˌɒɹQbʊdˈʊə',
  nasi: 'nˈɑːsi',
  goreng: 'ɡˈɒɹɛŋ',
  croissant: 'kwˈasɒn',
  // The one in her hair, and at the end of a rainbow.
  bow: 'bˈQ',
}

/** The animals of the Mix-Up Book: a crocofly is said like a crocodile at the front and a butterfly at the end. */
const BEATS = JSON.parse(fs.readFileSync(new URL('../../../src/data/mixups.json', import.meta.url)))
for (const a of BEATS)
  for (const b of BEATS)
    for (const c of BEATS)
      if (a !== b || b !== c)
        OWN[a.parts[0] + b.parts[1] + c.parts[2]] = (a.said[0] + b.said[1] + c.said[2])
          .replace('nɡ', 'ŋɡ')
          .replace(/([tkn])\1/, '$1')

/** Small words are said differently from place to place ("a", "the", "to"), and the phonemizer looks at the place. */
const SMALL = new Set(
  (
    'a an the to of and for from at as but by can could do does had has have he her him his i in is it its may me my ' +
    'must no not on or our shall she should so some than that their them then there these they this us was we were ' +
    'what when where which who will with would you your'
  ).split(' '),
)

let dictionary
function lookUp(word) {
  if (SMALL.has(word)) return null
  dictionary ??= { ...JSON.parse(fs.readFileSync(new URL('./models/words.json', import.meta.url))), ...OWN }
  // A word that is said in two ways ("read", "live", "use") is left to the phonemizer, with its endings.
  const inTwo = (w) => typeof dictionary[w] === 'object'
  if (inTwo(word)) return null
  if (dictionary[word]) return dictionary[word]
  // Endings, by the rules of English: cats, dogs, cherries, boxes; danced, opened.
  const stems = (rules) =>
    rules.filter(([end]) => word.endsWith(end)).map(([end, add]) => word.slice(0, -end.length) + add)
  const first = (list) => list.find((w) => w.length > 2 && dictionary[w])
  const one = first(
    stems([
      ['s', ''],
      ['ies', 'y'],
      ['es', ''],
    ]),
  )
  if (one) {
    const said = dictionary[one]
    return inTwo(one) ? null : said + (/[szʃʒʧʤ]$/.test(said) ? 'ɪz' : /[ptkfθ]$/.test(said) ? 's' : 'z')
  }
  const now = first(
    stems([
      ['d', ''],
      ['ed', ''],
    ]),
  )
  if (now) {
    const said = dictionary[now]
    return inTwo(now) ? null : said + (/[td]$/.test(said) ? 'ɪd' : /[pkfsʃʧθ]$/.test(said) ? 't' : 'd')
  }
  return null
}

const known = new Map()
/** For a word that the phonemizer gets wrong: what it writes, wherever the weight falls, and what it should be. */
async function correction(word) {
  if (!known.has(word)) {
    const right = lookUp(word)
    const wrong = right && signs((await phonemize(word, 'en')).join(' '))
    known.set(
      word,
      right && wrong !== right
        ? [
            new RegExp(
              `(?<=^| )${wrong.replace(/[ˈˌ]/g, '').split('').join('[ˈˌ]?').replace(/^/, '([ˈˌ]?)')}(?=$| )`,
              'g',
            ),
            right,
          ]
        : null,
    )
  }
  return known.get(word)
}

/** Two small words that the phonemizer writes as one: "in the", "do not". */
const APART = [
  [/(?<=^| )(ˌ?(?:ɪn|ɒn|ɒv|əv|wɪð|at|ət|fəɹ|fə|fɔː|fɹʌm|fɹɒm|tə|bˌ?I|wʌz|ɪz|nˌɒt))(ðə|ðɪ|ə|bi)(?=$| )/g, '$1 $2'],
  [/(?<=^| )(duː|dʌz|dɪd|ɪz|kan|kʊd|wɒz|wʌz)nˌɒt(?=$| )/g, '$1 nˈɒt'],
  [/(?<=^| )(ðɛːɹ?)([ˈˌ](?:ɑː|ɪz|ɪt)|w[ˈˌ](?:ɒz|ɜː))(?=$| )/g, '$1 $2'],
  [/(?<=^| )ˌWtəv(?=$| )/g, 'ˌWt əv'],
  [/(?<=^| )Iˈam(?=$| )/g, 'I ˈam'],
  [/(?<=^| )(ðˈ(?:at|ɪs))wˌɒn(?=$| )/g, '$1 wˌʌn'],
  [/(?<=^| )nˈQmˌɔː(ɹ?)(?=$| )/g, 'nˈQ mˈɔː$1'],
  [/(?<=^| )nˈQwˈɒn(?=$| )/g, 'nˈQ wˌʌn'],
  [/(?<=^| )wˈɒnhˈʌndɹɪd/g, 'wˈʌn hˈʌndɹəd'],
  [/(?<=^| )hˈʌndɹ[ɪə]dən(?=$| )/g, 'hˈʌndɹəd ən'],
]

/** Words said in two ways, where the phonemizer takes the wrong one: it only sees a piece of the sentence. */
const HERE = [
  [/(^|then )use /i, 'jˈuːs', 'jˈuːz'],
  [/(^|[.,!?] |and )close your/i, 'klˈQs', 'klˈQz'],
  [/\bwind (on|back)\b/i, 'wˈɪnd', 'wˈInd'],
]

const TEEN = /([θfsn]?)ˈ(ɜː|ɔː|ɪf|ɪks|ɛvən|A|In)tˌ?iːn(\s*)$/

/** At the start of a sentence "A" is read as in "a cat", unless it is the letter: "A is for apple." */
const LETTER_A = /^A(?= (is|says|starts|comes|spells|and [A-Z]\b))/

async function run(words, sentence) {
  let phones = signs((await phonemize(words, 'en')).join(' '))
  for (const [from, to] of APART) phones = phones.replace(from, to)
  // "1", "21" and "101" are read as "one" too.
  const all = words.toLowerCase().match(/[a-z][a-z'-]*/g) ?? []
  for (const word of new Set([...all, ...(/\d/.test(words) ? ['one', 'hundred', 'seventy'] : [])])) {
    const wrong = await correction(word)
    if (wrong) phones = phones.replace(wrong[0], wrong[1])
  }
  for (const [where, from, to] of HERE) if (where.test(sentence)) phones = phones.replace(from, to)
  // "13 cats", but "that is 13": at the end, all the weight is on "teen". Only so it is not taken for "thirty".
  if (/\b1[3-9]\s*$/.test(words)) phones = phones.replace(TEEN, '$1ˌ$2tˈiːn$3')
  return phones
}

/** A piece of a sentence. Marks stay as they are: the voice uses them. */
export async function phonesOf(text, sentence = text) {
  const parts = text
    .replace(LETTER_A, 'eigh')
    .replace(/’/g, "'")
    .replace(/[“”]/g, '"')
    .split(/([;:,.!?"]+)/)
    .filter(Boolean)
  const out = []
  for (const part of parts) {
    if (/^[;:,.!?"]+$/.test(part)) {
      out.push(part.replace(/"/g, ''))
      continue
    }
    const words = part.trim()
    if (/^\s/.test(part)) out.push(' ')
    if (words) out.push(await run(words, sentence))
    if (words && /\s$/.test(part)) out.push(' ')
  }
  return out
    .join('')
    .replace(/ z(?=[;:,.!? ]|$)/g, 'z')
    .replace(/əl(?=z?([;:,.!? ]|$))/g, 'ᵊl')
    .replace(/\s+/g, ' ')
}
