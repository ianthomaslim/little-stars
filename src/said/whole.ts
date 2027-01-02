/** What is never put together from pieces, however seldom it is heard: a sentence that she has just read by herself. */
import { notesOf, PHOTO_KINDS } from '../games/photos'

export const HEARD_WHOLE: readonly string[] = PHOTO_KINDS.flatMap((kind) => notesOf(kind).map(({ text }) => text))
