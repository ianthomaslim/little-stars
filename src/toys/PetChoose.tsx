/** Which pet, in which colour, with which name, and what it wears. */
import { useState } from 'react'
import { Icon } from '../components/Icon'
import { ExtraArt, PetArt } from './PetArt'
import { NAMES, type Kept, type Look } from './pet'
import { COAT_IDS, COATS, EXTRAS, PETS, type Pet } from './petlook'
import { EXTRA_NAMES, PET_NAMES, PET_TOY_SAYS } from './petwords'

const TABS = ['colour', 'wear', 'name'] as const
export type Tab = (typeof TABS)[number]

type Props = {
  kept: Kept
  onPet: (pet: Pet) => void
  onLook: (look: Partial<Look>) => void
  onTab: (tab: Tab) => void
  onDone: () => void
}

export function PetChoose({ kept, onPet, onLook, onTab, onDone }: Props) {
  const [tab, setTab] = useState<Tab>('colour')
  const look = kept.looks[kept.pet]
  const others = PETS.filter((pet) => pet !== kept.pet)
  return (
    <main className="pet-choose">
      <div className="pet-three" role="group" aria-label={PET_TOY_SAYS.choose}>
        {PETS.map((pet) => (
          <button
            key={pet}
            className={`pet-pick ${pet === kept.pet ? 'on' : pet === others[1] ? 'is-right' : ''}`}
            onClick={() => onPet(pet)}
            aria-label={PET_NAMES[pet].en.replace('!', '')}
            aria-pressed={pet === kept.pet}
          >
            <PetArt pet={pet} {...kept.looks[pet]} still={pet !== kept.pet} face={pet === kept.pet ? 'glad' : 'cosy'} />
          </button>
        ))}
      </div>
      <p className="pet-called">{look.name}</p>
      <div className="pet-tabs" role="group" aria-label="What to choose">
        {TABS.map((one) => (
          <button
            key={one}
            className={one === tab ? 'on' : ''}
            onClick={() => {
              setTab(one)
              onTab(one)
            }}
            aria-label={PET_TOY_SAYS[one]}
            aria-pressed={one === tab}
          >
            {one === 'colour' ? (
              <i className="pet-rainbow" />
            ) : one === 'wear' ? (
              <ExtraArt extra="bow" />
            ) : (
              <b>{look.name.slice(0, 1)}</b>
            )}
          </button>
        ))}
        <button className="pet-go" onClick={onDone} aria-label="Ready">
          <Icon name="check" />
        </button>
      </div>
      <div className={`pet-eight is-${tab}`} role="group" aria-label={PET_TOY_SAYS[tab]}>
        {tab === 'colour' &&
          COAT_IDS.map((coat) => (
            <button
              key={coat}
              className={coat === look.coat ? 'on' : ''}
              onClick={() => onLook({ coat })}
              aria-label={COATS[coat].name}
              aria-pressed={coat === look.coat}
            >
              <i
                style={{
                  background:
                    coat === 'spotted'
                      ? `radial-gradient(circle at 34% 34%, ${COATS[coat].dark} 24%, transparent 25%), radial-gradient(circle at 70% 64%, ${COATS[coat].dark} 19%, transparent 20%), ${COATS[coat].main}`
                      : COATS[coat].main,
                  borderColor: COATS[coat].dark,
                }}
              />
            </button>
          ))}
        {tab === 'wear' &&
          EXTRAS.map((extra) => (
            <button
              key={extra}
              className={extra === look.extra ? 'on' : ''}
              onClick={() => onLook({ extra })}
              aria-label={EXTRA_NAMES[extra]}
              aria-pressed={extra === look.extra}
            >
              <ExtraArt extra={extra} />
            </button>
          ))}
        {tab === 'name' &&
          NAMES.map((name) => (
            <button
              key={name}
              className={name === look.name ? 'on' : ''}
              onClick={() => onLook({ name })}
              aria-pressed={name === look.name}
            >
              {name}
            </button>
          ))}
      </div>
    </main>
  )
}
