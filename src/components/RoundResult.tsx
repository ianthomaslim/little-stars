/** The celebration at the end of every round: stars, a new sticker, and what to do next. */
import { useEffect, useState } from 'react'
import { emojiName, withArticle } from '../data/emoji'
import { cheer } from '../games/phrases'
import { useLater } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, type RoundReward } from '../lib/store'
import { Confetti } from './Confetti'
import { Icon, Star } from './Icon'
import { Mascot } from './Mascot'
import { VisualView } from './Visual'

type Props = {
  reward: RoundReward
  /** How many stars the round could have earned. */
  outOf: number
  onAgain: () => void
  onHome: () => void
}

export function RoundResult({ reward, outOf, onAgain, onHome }: Props) {
  const [shown, setShown] = useState(0)
  const later = useLater()
  const levelUp = reward.levelAfter > reward.levelBefore

  useEffect(() => {
    sfx.win()
    const name = getState().profile.name
    const sticker = reward.sticker ? ` You won a sticker: ${withArticle(emojiName(reward.sticker))}!` : ''
    void speak(`${cheer(Math.random)}${name ? ` Well done, ${name}!` : ''}${sticker}`)
    // Pop the stars in one at a time.
    for (let i = 1; i <= reward.stars; i++) {
      later(
        () => {
          setShown(i)
          sfx.star()
        },
        500 + i * 220,
      )
    }
  }, [reward, later])

  return (
    <div className="result" role="dialog" aria-label="Round finished">
      <Confetti />
      <div className="result-card">
        <Mascot mood="cheer" className="result-mascot" />
        <div
          className="result-stars"
          style={{ ['--n' as string]: outOf }}
          role="img"
          aria-label={`${reward.stars} stars`}
        >
          {Array.from({ length: outOf }, (_, i) => (
            <Star key={i} on={i < shown} className={i < shown ? 'star-pop' : ''} />
          ))}
        </div>
        {levelUp && <p className="result-level">Level {reward.levelAfter}!</p>}
        {reward.sticker && (
          <div className="result-sticker">
            <VisualView visual={{ kind: 'emoji', id: reward.sticker }} />
            <span>New sticker!</span>
          </div>
        )}
        <div className="result-actions">
          <button className="big-btn big-btn-quiet" onClick={onHome} aria-label="Home">
            <Icon name="home" />
          </button>
          <button className="big-btn big-btn-go" onClick={onAgain} aria-label="Play again">
            <Icon name="replay" />
          </button>
        </div>
      </div>
    </div>
  )
}
