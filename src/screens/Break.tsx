/** "Time for a break": shown when the play timer set by a grown-up runs out. */
import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { Mascot } from '../components/Mascot'
import { ParentGate } from '../components/ParentGate'
import { speak } from '../lib/speech'
import { getState } from '../lib/store'

export function Break({ onResume }: { onResume: () => void }) {
  const [gate, setGate] = useState(false)

  useEffect(() => {
    const name = getState().profile.name
    void speak(`Time for a break${name ? `, ${name}` : ''}! Twinkle is having a rest. See you soon!`)
  }, [])

  return (
    <div className="screen break">
      <Mascot mood="sleep" className="break-mascot" />
      <h1>Time for a break!</h1>
      <p>See you soon.</p>
      <button className="round-btn break-unlock" onClick={() => setGate(true)} aria-label="For grown-ups: keep playing">
        <Icon name="lock" />
      </button>
      {gate && <ParentGate title="Keep playing?" onPass={onResume} onCancel={() => setGate(false)} />}
    </div>
  )
}
