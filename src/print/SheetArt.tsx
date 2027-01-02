/** One page to print, as a drawing of the whole sheet of A4. */
import { memo } from 'react'
import { STAR } from '../components/starPath'
import { BookletArt } from './BookArt'
import { INK, MARGIN, PAPER, TEXT, TITLE } from './ink'
import { GreetingArt } from './GreetingArt'
import { CardsArt, ColourArt, DollArt, DotsArt, MazeArtPage } from './PlayArt'
import { saysOf } from './says'
import type { Sheet } from './sheets'
import { SumsArt } from './WorkArt'
import { HanziArt, KataArt, LettersArt, LinesArt, NameArt, NumbersArt, WordsArt } from './WritingArt'

function Inside({ sheet }: { sheet: Exclude<Sheet, { kind: 'book' | 'greeting' }> }) {
  switch (sheet.kind) {
    case 'lines':
      return <LinesArt {...sheet} />
    case 'name':
      return <NameArt {...sheet} />
    case 'letters':
      return <LettersArt {...sheet} />
    case 'numbers':
      return <NumbersArt {...sheet} />
    case 'words':
      return <WordsArt {...sheet} />
    case 'kata':
      return <KataArt {...sheet} />
    case 'hanzi':
      return <HanziArt {...sheet} />
    case 'sums':
      return <SumsArt {...sheet} />
    case 'dots':
      return <DotsArt {...sheet} />
    case 'maze':
      return <MazeArtPage {...sheet} />
    case 'colour':
      return <ColourArt {...sheet} />
    case 'doll':
      return <DollArt {...sheet} />
    case 'cards':
      return <CardsArt {...sheet} />
  }
}

/** Five stars to colour: she says herself how it went. */
const Stars = () => (
  <>
    <text {...TEXT} x={126} y={282.5} textAnchor="end" fontSize={4.6} fill="#6b6a85">
      How did it go? Colour the stars.
    </text>
    {[0, 1, 2, 3, 4].map((i) => (
      <path
        key={i}
        d={STAR}
        transform={`translate(${131 + i * 13.5} 274) scale(.125)`}
        fill="none"
        stroke="#e7a91f"
        strokeWidth={5}
        strokeLinejoin="round"
      />
    ))}
  </>
)

export const SheetArt = memo(function SheetArt({ sheet }: { sheet: Sheet }) {
  if (sheet.kind === 'book') return <BookletArt id={sheet.id} sheet={sheet.sheet} />
  if (sheet.kind === 'greeting') return <GreetingArt card={sheet.card} name={sheet.name} />
  const { title, text, stars } = saysOf(sheet)
  return (
    <svg viewBox={`0 0 ${PAPER.width} ${PAPER.height}`} className="sheet-page" role="img" aria-label={title}>
      <rect width={PAPER.width} height={PAPER.height} fill="#fff" />
      <g transform={`translate(${MARGIN} 11) scale(.15)`}>
        <path d={STAR} fill="#ffcf33" stroke="#e7a91f" strokeWidth={4} strokeLinejoin="round" />
        <path d="M40 48v5M60 48v5" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M41 62q9 9 18 0" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
      </g>
      <text {...TITLE} x={30} y={19} fontSize={8}>
        {title}
      </text>
      <text {...TEXT} x={30} y={26} fontSize={4.8} fill="#6b6a85">
        {text}
      </text>
      <text {...TEXT} x={138} y={17} fontSize={4.8} fill="#6b6a85">
        Name
      </text>
      <path d={`M152 18H${PAPER.width - MARGIN}`} stroke="#4b8fca" strokeWidth={0.45} />
      <Inside sheet={sheet} />
      {stars && <Stars />}
    </svg>
  )
})
