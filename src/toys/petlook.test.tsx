import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ToyIcon } from '../components/ToyIcon'
import { DRAWERS, TOYS } from '../data/toys'
import { FOODS, likes, NAMES, TRICKS, TRICK_MS } from './pet'
import { PetArt } from './PetArt'
import { COAT_IDS, COATS, EXTRAS, PETS, SPOTS } from './petlook'
import { COUNTS, FOOD_SAYS, noThanks, PET_CLIPS, PET_ENGLISH, PET_NAMES, TRICK_SAYS } from './petwords'
import { TONGUES } from './tongues'

describe('how the pet looks', () => {
  it('can be drawn in every coat and with everything it wears, each time in another way', () => {
    const all = PETS.flatMap((pet) => [
      ...COAT_IDS.map((coat) => renderToStaticMarkup(<PetArt pet={pet} coat={coat} />)),
      ...EXTRAS.slice(1).map((extra) => renderToStaticMarkup(<PetArt pet={pet} coat="golden" extra={extra} />)),
    ])
    expect(new Set(all).size).toBe(all.length)
    expect(new Set(COAT_IDS.map((id) => COATS[id].name)).size).toBe(8)
  })

  it('shows the mud where it is, and none when it is clean', () => {
    const muddy = renderToStaticMarkup(<PetArt pet="puppy" coat="white" mud={SPOTS.map(() => 1)} />)
    const clean = renderToStaticMarkup(<PetArt pet="puppy" coat="white" mud={SPOTS.map(() => 0)} />)
    expect(muddy.split('#7a5230')).toHaveLength(SPOTS.length + 1)
    expect(clean).not.toContain('#7a5230')
  })

  it('has a place in the toy box, and a picture on the lid', () => {
    expect(DRAWERS.flatMap(({ toys }) => [...toys])).toContain('pet')
    expect(TOYS.pet.title).toBe('My Pet')
    expect(renderToStaticMarkup(<ToyIcon toy="pet" />)).toContain('<svg')
  })
})

describe('what is said to the pet', () => {
  it('is there in three languages, and no two tricks or foods are called the same', () => {
    for (const all of [Object.values(TRICK_SAYS), Object.values(FOOD_SAYS), COUNTS, Object.values(PET_NAMES)])
      for (const tongue of TONGUES) expect(new Set(all.map((said) => said[tongue])).size, tongue).toBe(all.length)
    expect(new Set(PET_CLIPS.map(({ clip }) => clip)).size).toBe(PET_CLIPS.length)
  })

  it('tells why it does not want something, whatever it is given', () => {
    for (const pet of PETS)
      for (const food of FOODS)
        if (!likes(pet, food)) expect(PET_ENGLISH, `${pet} ${food}`).toContain(noThanks(pet, food))
  })

  it('greets it by every name, and has time for every trick', () => {
    for (const name of NAMES) expect(PET_ENGLISH).toContain(`Hello, ${name}!`)
    for (const trick of TRICKS) expect(TRICK_MS[trick]).toBeGreaterThan(1000)
  })
})
