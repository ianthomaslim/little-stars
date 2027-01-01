/** How a friend can feel. Each has a face of its own (drawn in Face.tsx). */
export const FEELINGS = [
  'happy',
  'glad',
  'calm',
  'sad',
  'crying',
  'angry',
  'cross',
  'scared',
  'tired',
  'surprised',
  'proud',
  'shy',
  'sorry',
  'puzzled',
  'asleep',
] as const
export type Feeling = (typeof FEELINGS)[number]
export const isFeeling = (id: string): id is Feeling => (FEELINGS as readonly string[]).includes(id)
