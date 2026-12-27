/**
 * Keeps small fingers out of the grown-ups' area: a times-table question that
 * a four-year-old cannot answer, with a new question after each wrong try.
 */
import { useState } from 'react'
import { randInt } from '../lib/random'
import { Icon } from './Icon'

type Props = {
  onPass: () => void
  onCancel: () => void
  title?: string
}

function newSum(): [number, number] {
  return [randInt(Math.random, 6, 9), randInt(Math.random, 6, 9)]
}

export function ParentGate({ onPass, onCancel, title = 'Grown-ups only' }: Props) {
  const [[a, b], setSum] = useState(newSum)
  const [typed, setTyped] = useState('')
  const [shake, setShake] = useState(false)

  const press = (digit: string) => {
    const value = (typed + digit).slice(0, 2)
    setTyped(value)
    if (value.length < 2) return
    if (Number(value) === a * b) {
      onPass()
    } else {
      setShake(true)
      setTimeout(() => {
        setShake(false)
        setTyped('')
        setSum(newSum())
      }, 450)
    }
  }

  return (
    <div className="gate" role="dialog" aria-label={title}>
      <div className={`gate-card ${shake ? 'shake' : ''}`}>
        <button className="round-btn gate-close" onClick={onCancel} aria-label="Close">
          <Icon name="close" />
        </button>
        <h2>{title}</h2>
        <p className="gate-question">
          What is {a} × {b}?
        </p>
        <output className="gate-answer" aria-live="polite">
          {typed.padEnd(2, '·')}
        </output>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} onClick={() => press(d)}>
              {d}
            </button>
          ))}
          <span />
          <button onClick={() => press('0')}>0</button>
          <button onClick={() => setTyped(typed.slice(0, -1))} aria-label="Delete">
            <Icon name="backspace" />
          </button>
        </div>
      </div>
    </div>
  )
}
