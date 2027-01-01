/** The bones of each animal, and how much room each piece takes, worked out once. */
import { DINOS, type DinoId } from './dinos'
import { bonesOf, boxOf, LAYERS, type Box, type PieceId, type Shape } from './dinoshape'

const BONES = new Map<DinoId, Partial<Record<PieceId, Shape[]>>>()
/** Worked out once for each of them. */
export function bones(id: DinoId): Partial<Record<PieceId, Shape[]>> {
  let found = BONES.get(id)
  if (!found) BONES.set(id, (found = bonesOf(DINOS[id].plan)))
  return found
}
export const piecesOf = (id: DinoId): PieceId[] => LAYERS.filter((piece) => bones(id)[piece])
const BOXES = new Map<string, Box>()
export function boxAt(id: DinoId, piece: PieceId): Box {
  const key = `${id}-${piece}`
  let found = BOXES.get(key)
  if (!found) BOXES.set(key, (found = boxOf(bones(id)[piece] ?? [])))
  return found
}
