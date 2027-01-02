/**
 * My Pet: a puppy, a kitten or a bunny to play with, to wash, to feed and to put to bed. It does what she says in
 * English, Bahasa Indonesia or Mandarin. Nothing happens to it while she is away, and it is glad whenever she comes.
 */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useClips, useSay } from '../lib/talk'
import { COLOUR_NAMES, THING_NAMES } from './dresswords'
import { keepToy, loadToy } from './keep'
import { cleanPet, FIRST_LOOKS, Wash, type Kept, type Look, type Place, type Wish } from './pet'
import type { CoatId, Extra, Pet } from './petlook'
import { voiceOf } from './petsounds'
import { PetChoose } from './PetChoose'
import { PetHome } from './PetHome'
import { helloTo, PET_NAMES, PET_TOY_SAYS, WISH_SAYS } from './petwords'
import { GREETINGS, lineOf, nextTongue, pinyinFor, TONGUE_NAMES, type Said } from './tongues'
import type { ToyProps } from './types'
import '../styles/pet.css'

const BUBBLE_MS = 3200
/** Said in all three languages for the wardrobe already. */
const COAT_SAYS: Partial<Record<CoatId, Said>> = {
  brown: COLOUR_NAMES.brown,
  white: COLOUR_NAMES.white,
  black: COLOUR_NAMES.black,
  pink: COLOUR_NAMES.pink,
  blue: COLOUR_NAMES.blue,
}
const EXTRA_SAYS: Partial<Record<Extra, Said>> = {
  bow: THING_NAMES.bow,
  scarf: THING_NAMES.scarf,
  crown: THING_NAMES.crown,
  glasses: THING_NAMES.glasses,
  party: THING_NAMES.party,
}

export function PetToy({ onBack }: ToyProps) {
  const [known] = useState(() => cleanPet(loadToy('pet')))
  const [kept, setKept] = useState<Kept>(() => known ?? { pet: 'puppy', looks: FIRST_LOOKS, tongue: 'en' })
  const [choosing, setChoosing] = useState(!known)
  const [place, setPlace] = useState<Place>('garden')
  const [wish, setWish] = useState<Wish | null>(null)
  const [wash] = useState(() => new Wash())
  const [bubble, setBubble] = useState<Said | null>(null)
  const { say, talking, caption } = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const turn = useRef(0)
  const { tongue } = kept

  const keep = (next: Kept) => {
    setKept(next)
    keepToy('pet', next)
  }
  const speakIn = async (what: Said, as: Kept['tongue']): Promise<boolean> => {
    const mine = ++turn.current
    setBubble(what)
    later(() => turn.current === mine && setBubble(null), BUBBLE_MS)
    return as === 'en' ? say(what.en) : clips.tell(lineOf(what, as), null)
  }
  const speak = (what: Said) => speakIn(what, tongue)
  const prompt = choosing ? PET_TOY_SAYS.choose : wish ? WISH_SAYS[wish] : PET_TOY_SAYS[place]
  const hello = (name: Look['name']) => say(helloTo(name), true)

  useMount(() => {
    if (!known) return void say(PET_TOY_SAYS.choose)
    void hello(known.looks[known.pet].name).then((ended) => ended && alive() && void say(PET_TOY_SAYS.garden))
  })

  const pickPet = (pet: Pet) => {
    unlockAudio()
    voiceOf[pet]()
    keep({ ...kept, pet })
    later(() => void speak(PET_NAMES[pet]), 420)
  }
  const pickLook = (look: Partial<Look>) => {
    unlockAudio()
    sfx.pop()
    const { pet, looks } = kept
    keep({ ...kept, looks: { ...looks, [pet]: { ...looks[pet], ...look } } })
    const words = look.coat ? COAT_SAYS[look.coat] : look.extra ? EXTRA_SAYS[look.extra] : undefined
    if (look.name) void hello(look.name)
    else if (words) void speak(words)
  }

  return (
    <div className="screen petting">
      <TopBar
        back
        onHome={onBack}
        prompt={prompt}
        caption={caption}
        talking={talking || clips.talking}
        onReplay={() => {
          unlockAudio()
          void say(prompt)
        }}
      >
        <button
          className="pet-speaks"
          onClick={() => {
            unlockAudio()
            sfx.flip()
            const next = nextTongue(tongue)
            keep({ ...kept, tongue: next })
            void speakIn(PET_NAMES[kept.pet], next)
          }}
          aria-label={`You speak ${TONGUE_NAMES[tongue]} with it. Another language`}
        >
          <span lang={tongue}>{GREETINGS[tongue]}</span>
        </button>
      </TopBar>
      {choosing ? (
        <PetChoose
          kept={kept}
          onPet={pickPet}
          onLook={pickLook}
          onTab={(tab) => {
            unlockAudio()
            sfx.tap()
            void say(PET_TOY_SAYS[tab], true)
          }}
          onDone={() => {
            unlockAudio()
            sfx.win()
            keep(kept)
            setPlace('garden')
            setBubble(null)
            setChoosing(false)
            void hello(kept.looks[kept.pet].name).then((ended) => ended && alive() && void say(PET_TOY_SAYS.garden))
          }}
        />
      ) : (
        <PetHome
          kept={kept}
          wash={wash}
          wish={wish}
          speak={speak}
          say={say}
          onPlace={(next) => {
            setPlace(next)
            setBubble(null)
            if (!wish) void say(PET_TOY_SAYS[next], true)
          }}
          onWish={setWish}
          onChoose={() => {
            unlockAudio()
            sfx.tap()
            setWish(null)
            setChoosing(true)
            void say(PET_TOY_SAYS.choose, true)
          }}
        />
      )}
      {bubble && (
        <p key={bubble.en} className="pet-words" lang={tongue}>
          {bubble[tongue]}
          {tongue === 'zh' && <small>{pinyinFor(bubble)}</small>}
        </p>
      )}
    </div>
  )
}
