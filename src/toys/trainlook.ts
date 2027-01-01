/** What the drawing, the script that moves the train and the tools of the Little Railway all have to know. */
import {
  beside,
  DX,
  DY,
  groundAt,
  HILL,
  inside,
  isPlace,
  leadsTo,
  opposite,
  railsAt,
  SIDES,
  spotAt,
  thingAt,
  turnedBy,
  type Decor,
  type Land,
  type Place,
  type Side,
  type Spot,
  type ThingKind,
} from './train'
import { PLACE_NAMES } from './trainwords'
import { PICK_NAMES } from './words'

// ------------------------------------------------------------------ what is in front

/** What is further down stands in front. The cars are put in between from the script: see trainshow.ts. */
export const thingLayer = (y: number) => 10 + y * 4
export const carLayer = (y: number) => 9 + Math.ceil(y * 4)
export const hillLayer = (y: number) => 10 + y * 4 + 3

// ------------------------------------------------------------------ where things are in the pictures

/** Where the smoke comes out, from the middle of the engine towards its front, and how high. */
export const FUNNEL = { along: 0.19, high: 0.47 }

/** Where light is seen in a station or a house at night, across and down in its picture. */
export const LIGHTS: Partial<Record<ThingKind, readonly (readonly [number, number])[]>> = {
  beach: [[46, 64]],
  farm: [[50, 50]],
  school: [[18, 88], [82, 88]], // prettier-ignore
  home: [[65, 92]],
  market: [[50, 74]],
  zoo: [[14, 62], [86, 62]], // prettier-ignore
  house: [[34, 92], [66, 92]], // prettier-ignore
  forest: [[50, 84]],
  mountain: [[50, 30]],
}

/** A road goes across the rails. Where there are none it goes up and down. */
export const roadUp = (land: Land, spot: Spot) => {
  const rails = railsAt(land, spot)
  return rails === 0 || leadsTo(rails, 1) || leadsTo(rails, 3)
}

/** On which side of a station the train comes by: there is its platform. Rather on the left or right, where more is seen. */
export const platformSide = (land: Land, spot: Spot): Side | undefined =>
  ([1, 3, 2, 0] as const).find((side) => {
    const next = beside(spot, side)
    return railsAt(land, next) > 0 && groundAt(land, next) !== HILL
  })
/** Where somebody stands who waits at a station, from its upper left corner: on the platform, and beside the picture. */
export const waitsOn = (side: Side | undefined): Spot =>
  side === 1 ? { x: 1.05, y: 0.96 } : side === 3 ? { x: -0.05, y: 0.96 } : { x: 0.82, y: side === 2 ? 1.1 : 0.99 }

/** The side of the points where no rails are. */
const openSide = (rails: number): Side => SIDES.find((side) => !leadsTo(rails, side)) ?? 0
/** Where the train comes from, as long as nobody knows: along the straight line. */
export const usualWay = (rails: number): Side => turnedBy(openSide(rails), 1)

/** Where the arrow of the points stands: on the side without rails, or in a corner where that side is off the land. */
export function signSpot(land: Land, cell: number): Spot {
  const spot = spotAt(land, cell)
  const side = openSide(land.rails[cell])
  if (inside(land, beside(spot, side))) return { x: spot.x + 0.5 + DX[side] * 0.53, y: spot.y + 0.5 + DY[side] * 0.53 }
  const ways = [1, 3].map((quarters) => turnedBy(side, quarters))
  const into = opposite(side)
  const corners = ways.map((way) => ({ x: DX[way] + DX[into], y: DY[way] + DY[into] }))
  // Rather where it covers nothing.
  const corner = corners.find(({ x, y }) => !thingAt(land, { x: spot.x + x, y: spot.y + y })) ?? corners[0]
  return { x: spot.x + 0.5 + corner.x * 0.6, y: spot.y + 0.5 + corner.y * 0.6 }
}

// ------------------------------------------------------------------ the tools

/** What can be taken out of a drawer and put on the land. Water and hills are drawn with the finger, like the rails. */
export type Pick = Place | Decor | 'water' | 'hill'
export const LAND_PICKS = ['tree', 'flowers', 'house', 'water', 'cow', 'sheep', 'hill', 'gate'] as const
export type Tool = 'rails' | 'rubber' | Pick
export type Drawer = 'stations' | 'land' | 'wagons'
/** How the train goes, or that it stands. */
export type Lever = 'slow' | 'fast' | 'stop'

export const isPick = (tool: Tool): tool is Pick => tool !== 'rails' && tool !== 'rubber'
export const pickName = (pick: Pick) => (isPlace(pick) ? PLACE_NAMES[pick].en : PICK_NAMES[pick])
