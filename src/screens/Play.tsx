/** Runs one game: the game itself, then the celebration, then again or home. */
import { useState, type CSSProperties } from 'react'
import { RoundResult } from '../components/RoundResult'
import { GAMES, QUIZ_GAME_IDS, type GameId, type QuizGameId } from '../data/games'
import { goHome } from '../lib/router'
import { breakDue } from '../lib/session'
import { stopSpeaking } from '../lib/speech'
import { finishRound, type RoundResult as Result, type RoundReward } from '../lib/store'
import { MemoryGame } from './MemoryGame'
import { QuizGame } from './QuizGame'
import { TracingGame } from './TracingGame'

type Props = {
  game: GameId
  /** Called instead of carrying on when the play timer has run out. */
  onBreak: () => void
}

export function Play({ game, onBreak }: Props) {
  const [roundNo, setRoundNo] = useState(0)
  const [finished, setFinished] = useState<{ reward: RoundReward; outOf: number } | null>(null)
  const info = GAMES[game]

  const finish = (result: Result) => setFinished({ reward: finishRound(game, result), outOf: result.asked })

  const home = () => {
    stopSpeaking()
    goHome()
  }
  const afterRound = (carryOn: () => void) => () => {
    if (breakDue()) {
      stopSpeaking()
      onBreak()
    } else {
      carryOn()
    }
  }
  const again = () => {
    setFinished(null)
    setRoundNo((n) => n + 1)
  }

  const theme = { '--game': info.color, '--game-shade': info.shade } as CSSProperties
  const isQuiz = (QUIZ_GAME_IDS as readonly string[]).includes(game)

  return (
    <div className="play" style={theme}>
      {isQuiz ? (
        <QuizGame key={roundNo} game={game as QuizGameId} onFinish={finish} onHome={home} />
      ) : game === 'memory' ? (
        <MemoryGame key={roundNo} onFinish={finish} onHome={home} />
      ) : (
        <TracingGame key={roundNo} onFinish={finish} onHome={home} />
      )}
      {finished && (
        <RoundResult
          reward={finished.reward}
          outOf={finished.outOf}
          onAgain={afterRound(again)}
          onHome={afterRound(home)}
        />
      )}
    </div>
  )
}
