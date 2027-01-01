/**
 * What stands still around the fish in Sound Fishing: a shore far off behind the boat, and plants and stones on the
 * sea bed. It is there so that a wide or a high screen is not empty. Nothing in it moves or can be touched, and it has
 * the colours of the sky and the water, because she is listening and the fish are what she looks for.
 */

const Cloud = ({ className }: { className: string }) => (
  <svg className={`fish-cloud ${className}`} viewBox="0 0 120 50">
    <path d="M20 46a14 14 0 0 1 2-28 23 23 0 0 1 42-7 18 18 0 0 1 33 9 13 13 0 0 1 3 26z" fill="#fff" />
  </svg>
)

export function FarShore() {
  return (
    <div className="fish-shore" aria-hidden="true">
      <Cloud className="one" />
      <Cloud className="two" />
      {/* An island with two palms on the one side, and hills on the other. */}
      <svg className="fish-island" viewBox="0 0 160 90">
        <path d="M0 90q34-26 84-23t76 23z" fill="#F3E4B4" />
        <path d="M22 76q26-28 62-21 34 2 52 23-58-14-114-2z" fill="#A9D9A4" />
        <path
          d="M66 62q9-20 5-42M92 62q-2-14 5-27"
          fill="none"
          stroke="#C6A077"
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M71 20Q54 8 40 24q16-5 31-4zM71 20q17-12 31 4-16-5-31-4zM71 20Q58 20 52 38q11-8 19-18zM71 20q13 0 19 18-11-8-19-18zM71 20q-6-13 5-18 3 9-5 18z"
          fill="#83C795"
        />
        <path
          d="M97 35q-12-8-22 3 11-3 22-3zM97 35q12-8 22 3-11-3-22-3zM97 35q-9 1-13 13 8-6 13-13zM97 35q9 1 13 13-8-6-13-13z"
          fill="#83C795"
        />
      </svg>
      <svg className="fish-hills" viewBox="0 0 220 70">
        <path d="M0 70Q40 22 92 48T172 36 220 70z" fill="#BFE3DC" />
        <path d="M40 70Q92 40 140 56T220 70z" fill="#A9D8C6" />
      </svg>
    </div>
  )
}

/** Long leaves that grow up from the sand. */
const Weed = ({ className, flip = false }: { className: string; flip?: boolean }) => (
  <svg className={`fish-plant ${className} ${flip ? 'flip' : ''}`} viewBox="0 0 120 200">
    <path d="M20 200Q2 150 20 110T14 30q26 36 16 80t4 90z" fill="#3E9DC6" />
    <path d="M52 200q-16-60 2-106T46 0q32 44 20 100t4 100z" fill="#3793BD" />
    <path d="M86 200q-12-40 4-74t-2-64q26 30 14 72t2 66z" fill="#3E9DC6" />
  </svg>
)

export function SeaBed() {
  return (
    <div className="fish-bed" aria-hidden="true">
      <Weed className="left" />
      <Weed className="right" flip />
      {/* The sand, as wide as the sea. */}
      <svg className="fish-weed" viewBox="0 0 400 60" preserveAspectRatio="none">
        <path d="M0 60V40q60-16 120 2t130-6 150 4v20z" fill="#D9CFA2" opacity={0.7} />
        <path d="M0 60V46q50-14 110-4t130-4 160 6v16z" fill="#E9D8A6" />
      </svg>
      <svg className="fish-stones" viewBox="0 0 150 60">
        <path d="M6 58q-2-30 24-32 20 0 24 20 12-12 26-2 10 6 10 14z" fill="#8FA9BC" />
        <path d="M16 42q4-10 14-11" fill="none" stroke="#B4C6D3" strokeWidth={4} strokeLinecap="round" />
        <path
          d="M122 30l6 10 12 2-8 8 1 10-11-4-11 4 1-10-8-8 12-2z"
          fill="#F0A98A"
          stroke="#F0A98A"
          strokeWidth={4}
          strokeLinejoin="round"
        />
      </svg>
      <svg className="fish-coral" viewBox="0 0 130 90">
        <path
          d="M40 88V60M40 66Q18 62 18 36M40 62q2-26-4-46M40 66q24-4 22-34M18 50Q8 46 8 34M62 46q10-4 12-16"
          fill="none"
          stroke="#DE9FB4"
          strokeWidth={9}
          strokeLinecap="round"
        />
        <path d="M84 86q2-26 20-26t20 26z" fill="#F4E3C4" />
        <path d="M104 60v26M94 64l4 22M114 64l-4 22" stroke="#DCC49A" strokeWidth={2.6} strokeLinecap="round" />
      </svg>
    </div>
  )
}
