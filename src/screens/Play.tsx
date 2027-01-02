/** Runs one game: the game itself, then the celebration, then on to the next one or home. */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { RoundResult } from '../components/RoundResult'
import { Tip } from '../components/Tip'
import { ALWAYS_THERE, GAMES, QUIZ_GAME_IDS, type GameId, type QuizGameId } from '../data/games'
import { TIPS } from '../data/tips'
import { lookAhead, readyToGoUp } from '../games/ready'
import { isNew, nextUp } from '../lib/journey'
import { goHome, goInstead } from '../lib/router'
import { breakDue } from '../lib/session'
import { stopSpeaking } from '../lib/speech'
import { finishRound, getState, type RoundResult as Result, type RoundReward } from '../lib/store'
import { keepPicture } from '../paint/wall'
import { World } from '../worlds/World'
import { AngklungGame } from './AngklungGame'
import { BagGame } from './BagGame'
import { BridgeGame } from './BridgeGame'
import { BrushGame } from './BrushGame'
import { BusGame } from './BusGame'
import { ClockGame } from './ClockGame'
import { DotsGame } from './DotsGame'
import { DetectiveGame } from './DetectiveGame'
import { DragonGame } from './DragonGame'
import { FeedGame } from './FeedGame'
import { FishGame } from './FishGame'
import { FriendsGame } from './FriendsGame'
import { HartaGame } from './HartaGame'
import { HideGame } from './HideGame'
import { HopGame } from './HopGame'
import { LabGame } from './LabGame'
import { LadybirdGame } from './LadybirdGame'
import { LanternGame } from './LanternGame'
import { MarketGame } from './MarketGame'
import { MazeGame } from './MazeGame'
import { MemoryGame } from './MemoryGame'
import { DrumsGame } from './DrumsGame'
import { FogGame } from './FogGame'
import { MolesGame } from './MolesGame'
import { PostGame } from './PostGame'
import { JuiceGame } from './JuiceGame'
import { FilmGame } from './FilmGame'
import { CastleGame } from './CastleGame'
import { RoadGame } from './RoadGame'
import { TourGame } from './TourGame'
import { BinsGame } from './BinsGame'
import { EggsGame } from './EggsGame'
import { FirefliesGame } from './FirefliesGame'
import { LunchGame } from './LunchGame'
import { WheelGame } from './WheelGame'
import { SheetGame } from './SheetGame'
import { HelpersGame } from './HelpersGame'
import { MixerGame } from './MixerGame'
import { SnackGame } from './SnackGame'
import { CampGame } from './CampGame'
import { ParadeGame } from './ParadeGame'
import { RaceGame } from './RaceGame'
import { PaintGame } from './PaintGame'
import { PartyGame } from './PartyGame'
import { PhotosGame } from './PhotosGame'
import { PizzaGame } from './PizzaGame'
import { SleepyGame } from './SleepyGame'
import { SaysGame } from './SaysGame'
import { TopsyGame } from './TopsyGame'
import { TonesGame } from './TonesGame'
import { TvGame } from './TvGame'
import { TwinsGame } from './TwinsGame'
import { WarungGame } from './WarungGame'
import { VanGame } from './VanGame'
import { PeekabooGame } from './PeekabooGame'
import { PopGame } from './PopGame'
import { PulauGame } from './PulauGame'
import { PuppetGame } from './PuppetGame'
import { PuzzleGame } from './PuzzleGame'
import { QuizGame } from './QuizGame'
import { RobotGame } from './RobotGame'
import { SafariGame } from './SafariGame'
import { SateGame } from './SateGame'
import { SeesawGame } from './SeesawGame'
import { ShareGame } from './ShareGame'
import { ShopGame } from './ShopGame'
import { SpyGame } from './SpyGame'
import { SquaresGame } from './SquaresGame'
import { StoryGame } from './StoryGame'
import { TownGame } from './TownGame'
import { TracingGame } from './TracingGame'
import { WizardGame } from './WizardGame'
import { WordsGame } from './WordsGame'

type Props = {
  game: GameId
  /** Called instead of carrying on when the play timer has run out. */
  onBreak: () => void
}

type Finished = {
  reward: RoundReward
  outOf: number
  picture?: string
  /** What comes after this, and whether she has never played it. */
  next: GameId
  fresh: boolean
}

/** What gets her unstuck, when her last round of this game was too hard. */
function tipFor(game: GameId): string | null {
  const { level, stuck } = getState().games[game]
  return stuck > 0 ? (TIPS[game][level - 1] ?? null) : null
}

export function Play({ game, onBreak }: Props) {
  const [roundNo, setRoundNo] = useState(0)
  const [finished, setFinished] = useState<Finished | null>(null)
  const [tip, setTip] = useState(() => tipFor(game))
  const info = GAMES[game]
  const over = useRef(false)

  // The device's own Back button leaves too, and what was being said must not go on over the next screen.
  useEffect(() => stopSpeaking, [])
  useEffect(() => {
    over.current = false
  }, [roundNo])
  useEffect(() => lookAhead(game, getState().games[game].level), [game, roundNo])

  /** A painting comes with its picture, to show in the celebration and to hang on her wall. */
  const finish = (result: Result, picture?: string) => {
    // Once only: the closing scene goes on behind the celebration, and she can have gone home from it already.
    if (over.current) return
    over.current = true
    if (picture) void keepPicture(picture, Date.now())
    const { games, items } = getState()
    // A good round goes up a level, unless that would leave behind letters or words she has not met yet.
    const stay = result.outcome === 'up' && !readyToGoUp(game, games[game].level, items)
    const reward = finishRound(game, stay ? { ...result, outcome: 'same' } : result)
    // After a painting comes another painting: she went there by herself, and her way waits on the home screen.
    const next = ALWAYS_THERE.includes(game) ? game : nextUp(getState())
    setFinished({ reward, outOf: result.asked, picture, next, fresh: isNew(getState(), next) })
  }

  /** The time is looked at whenever a round is over or left: going home in the middle is no way round it. */
  const unlessBreak = (carryOn: () => void) => () => {
    if (breakDue()) {
      stopSpeaking()
      onBreak()
    } else {
      carryOn()
    }
  }
  const home = unlessBreak(() => {
    stopSpeaking()
    goHome()
  })
  const onward = () => {
    if (finished && finished.next !== game) {
      stopSpeaking()
      goInstead(`/play/${finished.next}`)
      return
    }
    setFinished(null)
    setTip(tipFor(game))
    setRoundNo((n) => n + 1)
  }

  const theme = { '--game': info.color, '--game-shade': info.shade } as CSSProperties
  const isQuiz = (QUIZ_GAME_IDS as readonly string[]).includes(game)

  if (tip !== null) {
    return (
      <div className="play" style={theme}>
        <World game={game} />
        <Tip key={roundNo} game={game} tip={tip} onGo={() => setTip(null)} onHome={home} />
      </div>
    )
  }

  return (
    <div className="play" style={theme}>
      <World game={game} />
      {isQuiz ? (
        <QuizGame key={roundNo} game={game as QuizGameId} onFinish={finish} onHome={home} />
      ) : game === 'memory' ? (
        <MemoryGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'paint' ? (
        <PaintGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'pop' || game === 'sumpop' ? (
        <PopGame key={roundNo} game={game} onFinish={finish} onHome={home} />
      ) : game === 'feed' ? (
        <FeedGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'ispy' ? (
        <SpyGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'fishing' ? (
        <FishGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'wizard' ? (
        <WizardGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'topsy' ? (
        <TopsyGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'says' ? (
        <SaysGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'van' ? (
        <VanGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'sleepy' ? (
        <SleepyGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'pizza' ? (
        <PizzaGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'drums' ? (
        <DrumsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'fog' ? (
        <FogGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'maze' ? (
        <MazeGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'moles' ? (
        <MolesGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'robot' ? (
        <RobotGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'bus' ? (
        <BusGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'hide' ? (
        <HideGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'lab' ? (
        <LabGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'friends' ? (
        <FriendsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'lanterns' ? (
        <LanternGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'twins' ? (
        <TwinsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'detective' ? (
        <DetectiveGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'market' ? (
        <MarketGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'dragon' ? (
        <DragonGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'brush' ? (
        <BrushGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'angklung' ? (
        <AngklungGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'satay' ? (
        <SateGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'pulau' ? (
        <PulauGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'post' ? (
        <PostGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'race' ? (
        <RaceGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'juice' ? (
        <JuiceGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'film' ? (
        <FilmGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'sheet' ? (
        <SheetGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'photos' ? (
        <PhotosGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'bins' ? (
        <BinsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'eggs' ? (
        <EggsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'lunch' ? (
        <LunchGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'fireflies' ? (
        <FirefliesGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'wheel' ? (
        <WheelGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'tour' ? (
        <TourGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'crossing' ? (
        <RoadGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'castle' ? (
        <CastleGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'helpers' ? (
        <HelpersGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'mixer' ? (
        <MixerGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'snacks' ? (
        <SnackGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'camp' ? (
        <CampGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'parade' ? (
        <ParadeGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'tones' ? (
        <TonesGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'tv' ? (
        <TvGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'warung' ? (
        <WarungGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'treasure' ? (
        <HartaGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'party' ? (
        <PartyGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'peekaboo' ? (
        <PeekabooGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'dots' ? (
        <DotsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'puzzle' ? (
        <PuzzleGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'town' ? (
        <TownGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'squares' ? (
        <SquaresGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'hop' ? (
        <HopGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'words' ? (
        <WordsGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'story' ? (
        <StoryGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'ladybird' ? (
        <LadybirdGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'bag' ? (
        <BagGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'safari' ? (
        <SafariGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'seesaw' ? (
        <SeesawGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'bridge' ? (
        <BridgeGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'puppets' ? (
        <PuppetGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'shop' ? (
        <ShopGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'share' ? (
        <ShareGame key={roundNo} onFinish={finish} onHome={home} />
      ) : game === 'clock' ? (
        <ClockGame key={roundNo} onFinish={finish} onHome={home} />
      ) : (
        <TracingGame key={roundNo} onFinish={finish} onHome={home} />
      )}
      {finished && (
        <RoundResult
          reward={finished.reward}
          outOf={finished.outOf}
          picture={finished.picture}
          game={game}
          next={finished.next}
          fresh={finished.fresh}
          onNext={unlessBreak(onward)}
          onHome={home}
        />
      )}
    </div>
  )
}
