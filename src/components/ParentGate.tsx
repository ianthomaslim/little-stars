/**
 * Keeps small fingers out of the grown-ups' area: a times-table question that
 * a young child cannot answer, with a new question after each wrong try. After
 * a few wrong tries it has to be left alone for a while, and then for longer:
 * tapping any two numbers again and again gets nowhere.
 */
import { useEffect, useRef, useState } from 'react'
import { addWrongTry, forgetWrongTries, waitLeft } from '../lib/gate'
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
  const [waiting, setWaiting] = useState(() => waitLeft(Date.now()) > 0)
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => card.current?.focus(), [])

  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setWaiting(false), waitLeft(Date.now()))
    return () => clearTimeout(timer)
  }, [waiting])

  const press = (digit: string) => {
    if (shake || waiting) return
    const value = (typed + digit).slice(0, 2)
    setTyped(value)
    if (value.length < 2) return
    if (Number(value) === a * b) {
      forgetWrongTries()
      onPass()
    } else {
      addWrongTry(Date.now())
      setShake(true)
      setTimeout(() => {
        setShake(false)
        setTyped('')
        setSum(newSum())
        setWaiting(waitLeft(Date.now()) > 0)
      }, 450)
    }
  }

  return (
    <div
      className="gate"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel()
        else if (/^\d$/.test(event.key)) press(event.key)
        else if (event.key === 'Backspace') setTyped(typed.slice(0, -1))
      }}
    >
      <div className={`gate-card ${shake ? 'shake' : ''}`} ref={card} tabIndex={-1}>
        <button className="round-btn gate-close" onClick={onCancel} aria-label="Close">
          <Icon name="close" />
        </button>
        <h2>{title}</h2>
        <p className="gate-question">{waiting ? 'Too many tries. Wait a little.' : `What is ${a} × ${b}?`}</p>
        <output className="gate-answer" aria-live="polite">
          {typed.padEnd(2, '·')}
        </output>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} onClick={() => press(d)} disabled={waiting}>
              {d}
            </button>
          ))}
          <span />
          <button onClick={() => press('0')} disabled={waiting}>
            0
          </button>
          <button onClick={() => setTyped(typed.slice(0, -1))} disabled={waiting} aria-label="Delete">
            <Icon name="backspace" />
          </button>
        </div>
      </div>
    </div>
  )
}
