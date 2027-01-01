import { renderToStaticMarkup } from 'react-dom/server'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { Dressed } from './DressArt'
import { FITS, frameOf } from './dressfit'
import { cleanDressing, FRIENDS, hangs, isCarried, plainly, TABS, type Friend, type Look, type Worn } from './dressup'

/** The widest and highest frame there is, with a little more. */
const [x, y, width, height] = [-136, -76, 272, 390]
const AT_ONCE = 12

/** Everybody beside each other, drawn without a browser: the dots of each picture, as red, green, blue and opacity. */
async function photos(who: Friend, looks: readonly Look[]): Promise<Uint8Array[]> {
  const all: Uint8Array[] = []
  for (let at = 0; at < looks.length; at += AT_ONCE) {
    const some = looks.slice(at, at + AT_ONCE)
    const svg = renderToStaticMarkup(
      <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height * some.length}>
        {some.map((look, i) => (
          <svg key={i} y={i * height} width={width} height={height} viewBox={`${x} ${y} ${width} ${height}`}>
            <Dressed who={who} {...look} />
          </svg>
        ))}
      </svg>,
    )
    const dots = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer()
    const size = width * height * 4
    all.push(...some.map((_, i) => dots.subarray(i * size, (i + 1) * size)))
  }
  return all
}
const dot = (photo: Uint8Array, px: number, py: number) => {
  const at = (Math.round(py - y) * width + Math.round(px - x)) * 4
  return [...photo.subarray(at, at + 4)]
}
/** Points all round a place, and the place itself. */
const around = (px: number, py: number, wide: number, high: number) =>
  Array.from({ length: 13 }, (_, i) => {
    const far = i ? 1 : 0
    return [px + Math.cos((i * Math.PI) / 6) * wide * far, py + Math.sin((i * Math.PI) / 6) * high * far] as const
  })
const same = (one: number[], other: number[]) => one.every((value, i) => Math.abs(value - other[i]) < 12)

describe.each(FRIENDS)('everything on the %s', (who) => {
  const { eye, mouth } = FITS[who]
  const bare = { ...cleanDressing(null).looks[who], worn: [] }
  const sides = TABS.flatMap((tab) => hangs(tab, who)).flatMap((id): Worn[] => {
    const one = plainly(id)
    return isCarried(id)
      ? [
          { ...one, side: 1 },
          { ...one, side: -1 },
        ]
      : [one]
  })

  it('stays in the picture, and covers no eyes and no mouth', async () => {
    const [plain, ...dressed] = await photos(who, [bare, ...sides.map((one) => ({ ...bare, worn: [one] }))])
    const eyes = [-1, 1].flatMap((side) => around(side * eye.x, eye.y, 7 * eye.size, 9 * eye.size))
    const lips = around(0, mouth, 8, 4)
    const wrong = dressed.flatMap((photo, i) => {
      const { id } = sides[i]
      const faults: string[] = []
      const hides = (spots: typeof eyes) => spots.some(([px, py]) => !same(dot(photo, px, py), dot(plain, px, py)))
      if (id !== 'glasses' && id !== 'shades' && hides(eyes)) faults.push(`${id} covers the eyes`)
      if (hides(lips)) faults.push(`${id} covers the mouth`)
      const frame = frameOf(who, [{ id }])
      const outside = Array.from({ length: width * height }, (_, at) => at).some((at) => {
        const [px, py] = [x + (at % width), y + Math.floor(at / width)]
        const inside = px >= frame.x && px < frame.x + frame.width && py >= frame.y && py < frame.y + frame.height
        return !inside && photo[at * 4 + 3] > 0
      })
      if (outside) faults.push(`${id} is cut off`)
      return faults
    })
    expect(wrong).toEqual([])
  })
})
