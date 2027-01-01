/** The drawings of what stands on the floor of the Fish Tank. */
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { Thing } from './tank'

const PICTURES: Partial<Record<Thing, EmojiId>> = {
  castle: 'castle',
  crab: 'crab',
  octopus: 'octopus',
  mermaid: 'mermaid',
  volcano: 'volcano',
  snail: 'snail',
}

const Weed = () => (
  <svg viewBox="0 0 60 100" aria-hidden="true">
    <path d="M14 100C6 82 24 72 14 54 6 40 16 30 12 16 26 30 26 42 22 54 32 72 18 84 24 100z" fill="#35a866" />
    <path d="M30 100C24 74 42 62 32 38 26 24 34 12 30 0 46 16 46 30 42 42 52 66 34 80 40 100z" fill="#4cc27a" />
    <path d="M48 100C44 86 56 78 50 62 46 52 52 44 50 34 62 46 60 56 58 64 62 80 52 88 56 100z" fill="#2c9659" />
  </svg>
)

const Coral = () => (
  <svg viewBox="0 0 100 92" aria-hidden="true">
    <g fill="none" stroke="#ff7f8f" strokeWidth={11} strokeLinecap="round">
      <path d="M50 90V34M50 66Q28 62 26 34M50 56Q72 54 74 28M26 48Q14 46 12 34M74 44Q88 42 88 30M50 40Q42 28 44 14" />
    </g>
    <g fill="#ffb3bb">
      <circle cx={50} cy={50} r={2.4} />
      <circle cx={48} cy={74} r={2.4} />
      <circle cx={27} cy={42} r={2.4} />
      <circle cx={73} cy={38} r={2.4} />
      <circle cx={44} cy={20} r={2.4} />
    </g>
    <path d="M30 92q20 -12 40 0z" fill="#e8c98a" />
  </svg>
)

const Chest = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 100 92" aria-hidden="true">
    {open ? (
      <>
        <path d="M12 44Q10 8 50 8T88 44z" fill="#7c4a25" />
        <path d="M18 42Q18 15 50 15T82 42z" fill="#4c2c15" />
        <path d="M22 46q8 -14 18 -6 8 -16 20 -4 12 -8 18 10z" fill="#ffd23f" />
        <g fill="#ffeb8f">
          <circle cx={34} cy={38} r={4.6} />
          <circle cx={52} cy={33} r={4.6} />
          <circle cx={66} cy={39} r={4.6} />
        </g>
        <path d="M45 40l5 -5 5 5 -5 6z" fill="#ff5a7a" />
      </>
    ) : (
      <>
        <path d="M12 48Q10 20 50 20T88 48z" fill="#a8683a" />
        <path d="M24 26q-5 9 -5 22M76 26q5 9 5 22" fill="none" stroke="#ffcf33" strokeWidth={5} />
      </>
    )}
    <path d="M10 46h80v36q0 6 -6 6H16q-6 0 -6 -6z" fill="#8f5630" />
    <path d="M10 46h80v8H10z" fill="#b97a48" />
    <path d="M19 46v42M81 46v42" stroke="#ffcf33" strokeWidth={5} />
    <path d="M42 46h16v13q-8 8 -16 0z" fill="#ffcf33" />
    <circle cx={50} cy={54} r={2.8} fill="#6d3d1c" />
  </svg>
)

const Clam = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 100 84" aria-hidden="true">
    {open ? (
      <>
        <path d="M12 52Q6 6 50 4T88 52Q50 62 12 52z" fill="#c9a4ef" />
        <path d="M20 48Q18 14 50 12T80 48Q50 56 20 48z" fill="#f3e4ff" />
        <circle cx={50} cy={46} r={11} fill="#fff" />
        <circle cx={46} cy={42} r={3.6} fill="#ffe3f2" />
      </>
    ) : (
      <path d="M10 56Q12 24 50 24T90 56z" fill="#c9a4ef" />
    )}
    <path d="M8 52Q50 66 92 52 92 80 50 82 8 80 8 52z" fill="#b186e0" />
    <path d="M28 60q1 12 8 20M50 63v19M72 60q-1 12 -8 20" stroke="#9468c9" strokeWidth={3} fill="none" />
    {!open && (
      <path d="M28 52q2 -18 10 -26M50 54V24M72 52q-2 -18 -10 -26" stroke="#b186e0" strokeWidth={3} fill="none" />
    )}
  </svg>
)

const Starfish = () => (
  <svg viewBox="0 0 100 96" aria-hidden="true">
    <path
      d="M50 6C58 6 60 30 66 34S94 32 96 40 76 58 74 66 82 92 74 94 56 78 50 78 32 96 26 94 28 74 26 66 2 48 4 40 28 40 34 34 42 6 50 6z"
      fill="#ff9d5c"
    />
    <g fill="#ffd0a8">
      <circle cx={50} cy={26} r={3} />
      <circle cx={76} cy={46} r={3} />
      <circle cx={24} cy={46} r={3} />
      <circle cx={66} cy={76} r={3} />
      <circle cx={34} cy={76} r={3} />
    </g>
    <circle cx={42} cy={48} r={4} fill="#2f2b45" />
    <circle cx={58} cy={48} r={4} fill="#2f2b45" />
    <path d="M42 57q8 8 16 0" fill="none" stroke="#2f2b45" strokeWidth={3} strokeLinecap="round" />
  </svg>
)

const Wreck = () => (
  <svg viewBox="0 0 120 100" aria-hidden="true">
    <g transform="rotate(-9 60 70)">
      <path d="M52 62V8M84 62V24" stroke="#6b4630" strokeWidth={5} strokeLinecap="round" />
      <path d="M56 12q26 6 24 30 -12 -5 -24 -2z" fill="#e9e3d2" />
      <path d="M64 24l5 8 -8 3z" fill="#8fc7e4" />
      <path d="M52 8l-16 5 16 6z" fill="#e0465a" />
      <path d="M8 56h104q-6 38 -28 42H34Q14 92 8 56z" fill="#8a5a3c" />
      <path d="M8 56h104l-2 9H10z" fill="#a87350" />
      <circle cx={38} cy={76} r={6} fill="#4c2f1f" stroke="#c99b74" strokeWidth={3} />
      <circle cx={60} cy={78} r={6} fill="#4c2f1f" stroke="#c99b74" strokeWidth={3} />
      <path d="M78 70l14 4 -5 14 -13 -5z" fill="#3c2417" />
    </g>
  </svg>
)

export function ThingArt({ id, open = false }: { id: Thing; open?: boolean }) {
  const picture = PICTURES[id]
  if (picture) return <img src={emojiUrl(picture)} alt="" draggable={false} />
  switch (id) {
    case 'weed':
      return <Weed />
    case 'coral':
      return <Coral />
    case 'chest':
      return <Chest open={open} />
    case 'clam':
      return <Clam open={open} />
    case 'starfish':
      return <Starfish />
    default:
      return <Wreck />
  }
}
