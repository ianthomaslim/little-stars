/** The note. Every word can be tapped for help with reading it, and what does not fit the photo yet turns yellow. */
import { bare } from '../../books/book'
import type { Note } from '../../games/photos'
import { partsOf, type Lit } from './useNoteVoice'

type Props = { note: Note; lit: Lit | null; yellow: readonly number[]; onWord: (word: number) => void }

/** The letters of a word, sound by sound, with what stands before and after them. */
function lettersOf(text: string): { before: string; after: string; shown: string[] } {
  const from = text.toLowerCase().indexOf(bare(text))
  const shown: string[] = []
  let at = from
  for (const { letters } of partsOf(text) ?? []) shown.push(text.slice(at, (at += letters.length)))
  return { before: text.slice(0, from), after: text.slice(at), shown }
}

function Letters({ text, part }: { text: string; part?: number }) {
  const parts = part === undefined ? null : partsOf(text)
  if (!parts) return text
  const { before, after, shown } = lettersOf(text)
  return (
    <>
      {before}
      {shown.map((letters, i) => (
        <span key={i} className={i === part || parts[i].magic === part ? 'is-heard' : undefined}>
          {letters}
        </span>
      ))}
      {after}
    </>
  )
}

/** Two sentences are two lines. A riddle has three, and is written on in the way of a letter. */
function linesOf({ words }: Note): number[][] {
  const lines: number[][] = [[]]
  words.forEach(({ text }, i) => {
    lines[lines.length - 1].push(i)
    if (text.endsWith('.') && i < words.length - 1) lines.push([])
  })
  return lines.length > 2 ? [lines.flat()] : lines
}

/** How many letters a line has to hold: a short note fits on one, a long one is broken somewhere in the middle. */
function longest({ text, words }: Note, lines: readonly (readonly number[])[]): number {
  const long = Math.max(...lines.map((line) => line.reduce((sum, i) => sum + words[i].text.length + 1, 0)))
  return lines.length === 1 && text.length > 32 ? Math.ceil(text.length / 2) + 4 : long
}

export function NoteCard({ note, lit, yellow, onWord }: Props) {
  const lines = linesOf(note)
  return (
    <div className="photos-paper" style={{ ['--letters' as string]: longest(note, lines) }}>
      <div className="photos-note">
        {lines.map((line, n) => (
          <div key={n} className="photos-line">
            {line.map((i) => (
              <button
                key={i}
                className={`photos-word ${lit?.word === i ? 'is-lit' : ''} ${yellow.includes(i) ? 'is-yellow' : ''}`}
                onClick={() => onWord(i)}
              >
                <Letters text={note.words[i].text} part={lit?.word === i ? lit.part : undefined} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
