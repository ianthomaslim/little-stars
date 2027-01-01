/** The paints of the lab and what they become, each with a picture of something that has the colour. */
import type { EmojiId } from '../data/emoji'
import type { Mixed, Paint } from '../data/lab'

/** The colour itself, its dark side, its light side, and the picture: colour is never the only sign. */
type Look = { main: string; dark: string; light: string; picture: EmojiId }

export const LOOKS: Record<Paint | Mixed, Look> = {
  red: { main: '#f0444c', dark: '#c02c3b', light: '#ff8f8c', picture: 'strawberry' },
  yellow: { main: '#ffd02f', dark: '#dfa50f', light: '#ffeb94', picture: 'lemon' },
  blue: { main: '#2f86ea', dark: '#1c60b5', light: '#80bbff', picture: 'fish' },
  white: { main: '#fdfdff', dark: '#d5dcea', light: '#ffffff', picture: 'snowman' },
  black: { main: '#3a3850', dark: '#232138', light: '#6c6a88', picture: 'sunglasses' },
  orange: { main: '#ff8f2c', dark: '#dc6a0c', light: '#ffc085', picture: 'orange' },
  green: { main: '#42b850', dark: '#2a8a3b', light: '#96df97', picture: 'frog' },
  purple: { main: '#8e55d0', dark: '#6a37a6', light: '#c39cf0', picture: 'grapes' },
  pink: { main: '#ff9ab5', dark: '#e76f90', light: '#ffc9d7', picture: 'pig' },
  'light blue': { main: '#8fcbff', dark: '#5ea5e2', light: '#c8e6ff', picture: 'whale' },
  'light yellow': { main: '#fff0a3', dark: '#e2cb62', light: '#fff9d9', picture: 'moon' },
  grey: { main: '#9a9cab', dark: '#737586', light: '#c5c7d3', picture: 'elephant' },
}

/** In the rack is one tube for each experiment. Together they are a rainbow, which is what comes out at the end. */
export const TUBES = ['#ff5d62', '#ff9f43', '#ffd84a', '#5ccb6b', '#4aa8f0', '#a477ea']
