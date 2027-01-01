/** What lies in the tray of the garden, in this order. */
import { SEEDS } from './garden'
import { SEED_NAMES } from './words'

export const TOOLS = ['can', 'spade', ...SEEDS] as const
export type Tool = (typeof TOOLS)[number]

/** For whoever cannot see the pictures. */
export const toolName = (tool: Tool): string =>
  tool === 'can' ? 'The watering can' : tool === 'spade' ? 'The spade' : SEED_NAMES[tool].replace(/!$/, '')
