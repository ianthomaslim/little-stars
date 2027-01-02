/** What the board games share: who is playing, the pieces, whose turn it is, and the end. */
import type { CSSProperties, ReactNode } from 'react'
import { Confetti } from '../components/Confetti'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { emojiName, emojiUrl } from '../data/emoji'
import { sfx, unlockAudio } from '../lib/sfx'
import { PARTIES, PIECES, SEAT_COLOURS, seatsFor, type Party, type Piece, type Seat, type Table } from './together'

const coloured = (seat: Seat) =>
  ({ '--plain': SEAT_COLOURS[seat][0], '--deep': SEAT_COLOURS[seat][1] }) as CSSProperties

/** A round piece with a face on it. */
export function PieceArt({ seat, className = '' }: { seat: Seat; className?: string }) {
  return (
    <span className={`mate-piece ${className}`} style={coloured(seat)}>
      {seat === 'twinkle' ? <Mascot /> : <img src={emojiUrl(seat)} alt="" draggable={false} />}
    </span>
  )
}

const PARTY_NAMES: Record<Party, string> = {
  twinkle: 'Play with Twinkle',
  two: 'Two are playing',
  three: 'Three are playing',
}

type StartProps = {
  table: Table
  parties?: readonly Party[]
  /** The small board and the large one. */
  boards: readonly [small: ReactNode, big: ReactNode]
  names: readonly [small: string, big: string]
  onTable: (table: Table) => void
  onBegin: (party: Party) => void
}

/** Before it begins: which piece is hers, which board, and who plays. The last of them starts the game. */
export function TogetherStart({ table, parties = PARTIES, boards, names, onTable, onBegin }: StartProps) {
  const choose = (next: Table) => {
    unlockAudio()
    sfx.flip()
    onTable(next)
  }
  return (
    <div className="mate-start">
      <div className="mate-pieces" role="group" aria-label="Your piece">
        {PIECES.map((piece: Piece) => (
          <button
            key={piece}
            className={piece === table.mine ? 'is-mine' : ''}
            aria-pressed={piece === table.mine}
            aria-label={emojiName(piece)}
            onClick={() => choose({ ...table, mine: piece })}
          >
            <PieceArt seat={piece} />
          </button>
        ))}
      </div>
      <div className="mate-boards" role="group" aria-label="The board">
        {boards.map((board, i) => (
          <button
            key={i}
            className={table.big === (i === 1) ? 'is-mine' : ''}
            aria-pressed={table.big === (i === 1)}
            aria-label={names[i]}
            onClick={() => choose({ ...table, big: i === 1 })}
          >
            {board}
          </button>
        ))}
      </div>
      <div className="mate-parties">
        {parties.map((party) => (
          <button
            key={party}
            aria-label={PARTY_NAMES[party]}
            onClick={() => {
              unlockAudio()
              sfx.chime(5)
              onBegin(party)
            }}
          >
            {seatsFor(party, table.mine).map((seat) => (
              <PieceArt key={seat} seat={seat} />
            ))}
          </button>
        ))}
      </div>
    </div>
  )
}

type SeatsProps = { seats: readonly Seat[]; turn: number | null; counts?: readonly number[] }

/** Everybody at the board; whose turn it is stands out. */
export function Seats({ seats, turn, counts }: SeatsProps) {
  return (
    <div className="mate-seats" aria-hidden="true">
      {seats.map((seat, i) => (
        <span key={seat} className={turn === i ? 'is-next' : ''}>
          <PieceArt seat={seat} />
          {counts && <b>{counts[i]}</b>}
        </span>
      ))}
    </div>
  )
}

/** It is over: whoever won hops, and it can be played again. */
export function Over({ winner, onAgain }: { winner: Seat | null; onAgain: () => void }) {
  return (
    <div className="mate-over">
      {winner && <PieceArt seat={winner} className="is-winner" />}
      <button
        className="mate-again"
        aria-label="Play again"
        onClick={() => {
          unlockAudio()
          sfx.tap()
          onAgain()
        }}
      >
        <Icon name="replay" />
      </button>
      {winner && <Confetti />}
    </div>
  )
}
