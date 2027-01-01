/** What the jobs of Juice Bar share. */
/** After a wrong one everything rests for a moment. */
export const NAP_MS = 1500
/** One cup after the other, about as fast as they are counted aloud. */
export const CUP_MS = 620
export const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
