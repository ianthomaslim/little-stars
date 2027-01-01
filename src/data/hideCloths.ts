/** The little cloths of Hide and Seek that somebody can be under: six for each place, all different. */
import type { SceneId, Stand } from '../games/hide'
import type { Tone } from './hideThings'

export type Motif = 'dots' | 'stripes' | 'checks' | 'stars' | 'hearts' | 'leaves'
export type Cloth = {
  main: string
  dark: string
  light: string
  motif: Motif
  /** What she would call it, where that could be mixed up with a thing of the same colour. */
  tone?: Tone
}

const CLOTHS: Record<SceneId, readonly Cloth[]> = {
  playroom: [
    { main: '#7E8CF0', dark: '#5361C4', light: '#C6CDFF', motif: 'stars', tone: 'blue' },
    { main: '#FF9DBB', dark: '#D8688F', light: '#FFE0EA', motif: 'dots' },
    { main: '#F9C846', dark: '#D09A1B', light: '#FFF1BF', motif: 'stripes', tone: 'yellow' },
    { main: '#6CC5B8', dark: '#3E968A', light: '#D3F2EC', motif: 'checks' },
    { main: '#F08A5D', dark: '#C1623A', light: '#FFD9C4', motif: 'hearts' },
    { main: '#A986E3', dark: '#7D5CB9', light: '#E4D6FA', motif: 'dots' },
  ],
  kitchen: [
    { main: '#F0716A', dark: '#BF4640', light: '#FFD0CC', motif: 'checks', tone: 'red' },
    { main: '#5F9FE8', dark: '#3A73B8', light: '#CFE4FC', motif: 'checks', tone: 'blue' },
    { main: '#F9C846', dark: '#D09A1B', light: '#FFF1BF', motif: 'dots', tone: 'yellow' },
    { main: '#8BC66B', dark: '#5F9A42', light: '#DDF3CF', motif: 'stripes' },
    { main: '#F3A2C4', dark: '#CB6F97', light: '#FFE3EE', motif: 'hearts' },
    { main: '#9C86DD', dark: '#7059B2', light: '#DDD3F7', motif: 'checks' },
  ],
  garden: [
    { main: '#F391B2', dark: '#C96189', light: '#FFE0EA', motif: 'leaves' },
    { main: '#F9C846', dark: '#D09A1B', light: '#FFF6D3', motif: 'dots', tone: 'yellow' },
    { main: '#6FA6EE', dark: '#4678BF', light: '#D5E6FC', motif: 'stars', tone: 'blue' },
    { main: '#F08A5D', dark: '#C1623A', light: '#FFD9C4', motif: 'leaves' },
    { main: '#B08BE6', dark: '#8260BC', light: '#EADDFB', motif: 'hearts' },
    { main: '#F2777A', dark: '#C14B50', light: '#FFD5D5', motif: 'stripes', tone: 'red' },
  ],
  farm: [
    { main: '#5F9FE8', dark: '#3A73B8', light: '#CFE4FC', motif: 'checks', tone: 'blue' },
    { main: '#F391B2', dark: '#C96189', light: '#FFE0EA', motif: 'dots' },
    { main: '#7BC47F', dark: '#4F9756', light: '#DCF3DC', motif: 'checks' },
    { main: '#9C86DD', dark: '#7059B2', light: '#DDD3F7', motif: 'stars' },
    { main: '#F27E5E', dark: '#C1553A', light: '#FFD8CB', motif: 'checks', tone: 'red' },
    { main: '#4DBDB3', dark: '#2E9088', light: '#CDF1ED', motif: 'hearts' },
  ],
  beach: [
    { main: '#F0716A', dark: '#BF4640', light: '#FFE9E6', motif: 'stripes', tone: 'red' },
    { main: '#4F93E6', dark: '#3370BD', light: '#E1EEFD', motif: 'stripes', tone: 'blue' },
    { main: '#63B866', dark: '#43934D', light: '#E2F5E1', motif: 'stripes' },
    { main: '#9C80DF', dark: '#775ABB', light: '#EBE3FB', motif: 'stars' },
    { main: '#F391B2', dark: '#C96189', light: '#FFE8F0', motif: 'stripes' },
    { main: '#3FB3C9', dark: '#23879B', light: '#D6F3F8', motif: 'dots', tone: 'blue' },
  ],
}

/** Where a thing is asked for by its colour, that colour is only to be seen on the thing, and never on a cloth. */
export function clothsFor(scene: SceneId, stands: readonly (Stand | null)[]): readonly Cloth[] {
  const asked = new Set(stands.map((stand) => stand?.tone))
  return CLOTHS[scene].filter(({ tone }) => !tone || !asked.has(tone))
}
