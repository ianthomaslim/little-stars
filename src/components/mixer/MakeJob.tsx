/** Two cards go into the machine, in the order in which they are heard. What is no word comes out again. */
import { useRef, useState } from 'react'
import { partPic, partsOf } from '../../data/mixer'
import { big, type Make } from '../../games/mixer'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob } from '../../lib/task'
import { Machine, type Mood } from './Machine'
import { cough, NAP_MS, RUN_MS, startMachine } from './machinery'
import { Cards, Room, type MixProps } from './Room'

type Slots = [number | null, number | null]

export function MakeJob({ task, kept, ...round }: MixProps<Make>) {
  const later = useLater()
  const nap = useNap()
  const [slots, setSlots] = useState<Slots>([null, null])
  const [machine, setMachine] = useState<Mood>('idle')
  const [pointed, setPointed] = useState(false)
  const held = useRef<Slots>([null, null])
  const put = (next: Slots) => {
    held.current = next
    setSlots(next)
  }
  const wanted = partsOf(task.word).map((part) => task.tiles.indexOf(part))
  const { now, coaching, say, wait, rest, settle, enjoy, slip, helped, bar } = useJob(
    { ...task, asked: nap.wake },
    round,
    (speak) => {
      // Only what belongs there stays in the machine.
      put([held.current[0] === wanted[0] ? wanted[0] : null, held.current[1] === wanted[1] ? wanted[1] : null])
      nap.wake()
      void speak(task.show, true)
      later(() => setPointed(true), 900)
    },
  )

  const work = () => {
    setMachine('running')
    startMachine(later)
    later(() => {
      setMachine('done')
      enjoy(`${yes(Math.random)} ${task.done}`, 3000)
    }, RUN_MS)
  }

  const pickCard = (i: number) => {
    const s = now.current
    if (s.busy || nap.dozing()) return void sfx.tap()
    const [a, b] = held.current
    if (a === i || b === i) {
      if (s.coaching) return
      sfx.pop()
      put([a === i ? null : a, b === i ? null : b])
      return
    }
    if (s.coaching && i !== (a === null ? wanted[0] : wanted[1])) return void sfx.tap()
    rest()
    const next: Slots = a === null ? [i, b] : [a, i]
    put(next)
    sfx.plop()
    if (next[0] === null || next[1] === null) {
      void say(`${big(task.tiles[i])}.`)
      if (!s.coaching) wait()
      return
    }
    setPointed(false)
    if (next[0] === wanted[0] && next[1] === wanted[1]) {
      settle()
      later(work, 450)
      return
    }
    if (next[0] === wanted[1] && next[1] === wanted[0]) {
      // The right two, the wrong way round: the machine turns them, and she hears it.
      helped()
      settle()
      later(() => {
        sfx.boing()
        void say(task.turned, true).then(() => later(work, 350))
        later(() => put([wanted[0], wanted[1]]), 700)
      }, 500)
      return
    }
    nap.sleep(NAP_MS + RUN_MS)
    later(() => {
      setMachine('running')
      startMachine(later)
    }, 300)
    later(() => {
      setMachine('coughing')
      put([null, null])
      void slip(task.why, cough)
      later(() => setMachine((was) => (was === 'coughing' ? 'idle' : was)), 900)
    }, RUN_MS)
  }

  const cards = task.tiles.map((part) =>
    task.written ? { word: part, label: part } : { pic: partPic(part), word: part, label: part },
  )
  const done = machine === 'done'
  return (
    <Room
      bar={bar}
      text={task.text}
      look="is-make"
      kept={kept}
      tray={
        <Cards
          cards={cards}
          asleep={nap.asleep && !done}
          used={slots.filter((one) => one !== null)}
          pointed={pointed && coaching ? (slots[0] === null ? wanted[0] : wanted[1]) : null}
          onPick={pickCard}
        />
      }
    >
      <Machine
        mood={machine}
        puts={slots.map((i) => (done || i === null ? null : { pic: cards[i].pic, word: cards[i].word }))}
        shows={task.made.pic}
        out={done ? { pic: task.made.pic, count: 1, word: task.word } : null}
      />
    </Room>
  )
}
