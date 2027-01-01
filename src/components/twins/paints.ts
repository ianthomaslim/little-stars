/** The colours of Spot the Difference, and what a drawing of it knows. */
import type { ReactNode } from 'react'
import type { Tone } from '../../data/twinScenes'
import type { Value } from '../../games/twins'

export const INK = '#2b2a4c'
export type Paint = { main: string; dark: string; light: string }
export const PAINT: Record<Tone, Paint> = {
  red: { main: '#ef5350', dark: '#c4373a', light: '#ff9a90' },
  blue: { main: '#3f8cf0', dark: '#2464c0', light: '#93c5ff' },
  yellow: { main: '#ffcb3d', dark: '#dd9c10', light: '#ffe897' },
  purple: { main: '#8e63d6', dark: '#673fae', light: '#c4a8f2' },
  orange: { main: '#ff9238', dark: '#d76a12', light: '#ffc491' },
}

/** How a thing looks just now: every pair of its looks as the first or the second one. */
export type Way = { tone: Value; count: Value; state: Value; spot: Value }
/** A thing, drawn into a box of its own size, and looking to the left if it looks anywhere. */
export type Drawing = (way: Way) => ReactNode
/** A place: what stands behind the things, the things, and what is in front of them. */
export type PlaceArt = { Back: () => ReactNode; Front?: () => ReactNode; things: Record<string, Drawing> }
