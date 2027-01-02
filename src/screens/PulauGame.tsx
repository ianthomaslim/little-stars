/** Sail the Islands: five voyages over the map of Indonesia, and at the end her passport with everything she has found. */
import { useState } from 'react'
import { Arrival } from '../components/pulau/Arrival'
import { Deck } from '../components/pulau/Deck'
import { Paspor } from '../components/pulau/Paspor'
import { SeaMap } from '../components/pulau/SeaMap'
import { useVoyage } from '../components/pulau/useVoyage'
import { WargaArt } from '../components/pulau/WargaArt'
import { TopBar } from '../components/TopBar'
import { START, type Harbour } from '../data/laut'
import type { Muatan, PulauId } from '../data/nusantara'
import { loadPaspor } from '../games/paspor'
import { makePulauRound, startOf, type Voyage } from '../games/pulau'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs, type JobProps } from '../lib/task'
import '../styles/pulau.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}
type Found = Partial<Record<PulauId, Muatan>>

type SailProps = JobProps & {
  voyage: Voyage
  from: Harbour
  found: Found
  known: ReadonlySet<PulauId>
  onMoved: (to: PulauId) => void
  onFound: (id: PulauId, what: Muatan) => void
}

function Sail({ voyage, from, found, known, onMoved, onFound, ...round }: SailProps) {
  const sail = useVoyage({ voyage, round, from, onMoved, onFound })
  const { visit, card, line } = sail
  return (
    <div className="screen pulau">
      <TopBar
        onHome={round.onHome}
        marks={round.marks}
        current={round.index}
        prompt={voyage.text}
        talking={sail.talking}
        onReplay={sail.hear}
        onShowMe={sail.showMe}
      />
      <main className="pulau-room">
        <SeaMap
          open={voyage.open}
          signs={voyage.signs}
          known={known}
          found={found}
          here={sail.here}
          trip={sail.trip}
          shown={sail.shown}
          asleep={sail.asleep}
          onTap={sail.tapped}
          visit={
            visit && {
              id: visit.id,
              what: (
                <>
                  <WargaArt who={visit.who} />
                  <b key={line?.text}>{line?.where === 'island' ? line.text : ''}</b>
                </>
              ),
            }
          }
        >
          {card && <Arrival id={card.id} what={card.what} />}
        </SeaMap>
        <Deck
          voyage={voyage}
          leg={sail.leg}
          line={line}
          talking={sail.talking}
          helping={sail.shown !== null}
          happy={card !== null}
          onHear={sail.hear}
        />
      </main>
    </div>
  )
}

export function PulauGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makePulauRound(getState().games.pulau.level, Math.random, itemWeight, loadPaspor()))
  const [result, setResult] = useState<RoundResult | null>(null)
  const [here, setHere] = useState<Harbour>(() => startOf(round) ?? START)
  const [found, setFound] = useState<Found>({})
  const [known, setKnown] = useState<ReadonlySet<PulauId>>(() => new Set())
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Paspor
        found={round.flatMap(({ cargo }) => cargo)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  return (
    <Sail
      key={jobs.index}
      voyage={round[jobs.index]}
      from={here}
      found={found}
      known={known}
      onMoved={(to) => {
        setHere(to)
        setKnown((was) => (was.has(to) ? was : new Set([...was, to])))
      }}
      onFound={(id, what) => setFound((was) => ({ ...was, [id]: what }))}
      {...jobs}
    />
  )
}
