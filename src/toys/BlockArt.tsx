/** Small pictures of what is built with blocks, painted by the same hand as the town itself. */
import { useEffect, useRef } from 'react'
import { angleOf, paintSky, paintTown, viewFor } from './blockpaint'
import { BARE, work, type Ink, type Tool, type Town } from './blocks'

/** A town, or an idea without the ground it stands on. */
export function BlockPicture({ town, bare = false, big = false }: { town: Town; bare?: boolean; big?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [width, height] = big ? [440, 400] : [220, 200]
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)
    if (!bare) paintSky(ctx, width, height, town.place, 0)
    const high = Math.max(1, ...town.cells.map(({ stack }) => stack.length))
    paintTown(ctx, viewFor(width, height, town.side, angleOf(0), high), { town, dark: 0, time: 0, walkers: [], bare })
  }, [town, bare, width, height])
  return <canvas ref={canvas} className="blok-picture" width={width} height={height} aria-hidden="true" />
}

/** How large a piece is drawn on its button, and how high it is: small things are shown from nearer. */
const SIZES: Partial<Record<Tool, readonly [number, number]>> = {
  roof: [66, 0.8],
  tower: [70, 0.45],
  flag: [92, 1],
  tree: [96, 1.1],
  flowers: [112, 0.3],
  lamp: [100, 0.95],
  path: [78, 0],
  water: [78, 0],
}

/** One piece by itself, on the button that takes it. */
export function PieceArt({ tool, ink }: { tool: Tool; ink: Ink }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, 120, 120)
    const town: Town = { side: 1, place: 'meadow', cells: [work(BARE, tool, ink)[0]] }
    const [k, high] = SIZES[tool] ?? [66, 1]
    const view = { angle: angleOf(0), side: 1, tilt: 0.5, rise: 0.82, k, cx: 60, cy: 60 + (high * 0.82 * k) / 2 }
    paintTown(ctx, view, { town, dark: 0, time: 0, walkers: [], bare: true })
  }, [tool, ink])
  return <canvas ref={canvas} className="blok-piece" width={120} height={120} aria-hidden="true" />
}
