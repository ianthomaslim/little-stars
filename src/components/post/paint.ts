/** The colours of the doors, and the darker edge of each. */
import type { Door } from '../../games/post'

export const PAINT: Record<Door, [colour: string, edge: string]> = {
  red: ['#E5484D', '#A92B32'],
  blue: ['#3E7BFA', '#2454BD'],
  green: ['#2FA45F', '#1D7241'],
  yellow: ['#FFC531', '#D1930A'],
  pink: ['#FF86B6', '#D9558A'],
  purple: ['#8E5BD9', '#6437A8'],
}
