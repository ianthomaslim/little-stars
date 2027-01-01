/** The tools of the Little Railway and the drawers with everything she can put on the land and hang on the train. */
import { memo } from 'react'
import { Icon } from '../components/Icon'
import { emojiUrl } from '../data/emoji'
import { isPlace, PLACES, type Land } from './train'
import { BuffersIcon, FlowersIcon, LandIcon, PlaceIcon, RailsIcon, ThingArt, WagonIcon } from './TrainArt'
import { LAND_IDS, MOST_WAGONS, WAGONS, type LandId, type Wagon } from './trainlands'
import { SmallLand } from './TrainLand'
import { isPick, LAND_PICKS, pickName, type Drawer, type Lever, type Pick, type Tool } from './trainlook'
import { PICK_NAMES } from './words'

/** What a thing looks like on its button, and in her hand. */
export const PickArt = memo(function PickArt({ pick }: { pick: Pick }) {
  if (isPlace(pick)) return <PlaceIcon place={pick} />
  if (pick === 'flowers') return <FlowersIcon />
  if (pick === 'water' || pick === 'hill' || pick === 'gate') return <LandIcon pick={pick} />
  return <ThingArt kind={pick} look={pick === 'house' ? 1 : pick === 'tree' ? 2 : 0} />
})

const LEVER_ART = {
  slow: { emoji: 'turtle', says: 'The train goes slowly. Faster!' },
  fast: { emoji: 'rabbit', says: 'The train goes fast. Stop!' },
  stop: { emoji: 'hand', says: 'The train stands still. Go!' },
} as const

type TrayProps = {
  tool: Tool
  drawer: Drawer | null
  lever: Lever
  onTool: (tool: 'rails' | 'rubber') => void
  onDrawer: (drawer: Drawer) => void
  onLever: () => void
}

/** The bar with the tools. What she has taken from a drawer is shown on the button of the drawer. */
export function Tray({ tool, drawer, lever, onTool, onDrawer, onLever }: TrayProps) {
  const mine = isPick(tool) ? (isPlace(tool) ? 'stations' : 'land') : null
  const open = (which: Drawer) => ({
    className: `rail-tool ${which} ${mine === which ? 'on' : ''} ${drawer === which ? 'open' : ''}`,
    onClick: () => onDrawer(which),
    'aria-expanded': drawer === which,
  })
  return (
    <div className="rail-tray" role="group" aria-label="Tools">
      <button
        className={`rail-tool ${tool === 'rails' ? 'on' : ''}`}
        onClick={() => onTool('rails')}
        aria-label="Draw rails"
        aria-pressed={tool === 'rails'}
      >
        <RailsIcon />
      </button>
      <button
        className={`rail-tool rubber ${tool === 'rubber' ? 'on' : ''}`}
        onClick={() => onTool('rubber')}
        aria-label="Rub out"
        aria-pressed={tool === 'rubber'}
      >
        <Icon name="eraser" />
      </button>
      <button {...open('stations')} aria-label="Stations">
        {mine === 'stations' ? <PickArt pick={tool as Pick} /> : <PlaceIcon place="zoo" />}
      </button>
      <button {...open('land')} aria-label="Trees, houses, animals, water">
        {mine === 'land' ? <PickArt pick={tool as Pick} /> : <ThingArt kind="tree" look={2} />}
      </button>
      <button {...open('wagons')} aria-label="Wagons">
        <WagonIcon wagon="coach" />
      </button>
      <button className={`rail-tool lever ${lever}`} onClick={onLever} aria-label={LEVER_ART[lever].says}>
        <img src={emojiUrl(LEVER_ART[lever].emoji)} alt="" draggable={false} />
        <span>
          <i />
          <i />
        </span>
      </button>
    </div>
  )
}

type DrawerProps = {
  which: Drawer
  /** She has something from it in her hand: it is out of the way, but stays, for her finger began on it. */
  away: boolean
  tool: Tool
  land: Land
  wagons: readonly Wagon[]
  /** For the keyboard. A finger or a mouse is dealt with by the toy. */
  onPick: (pick: Pick) => void
  onHang: (wagon: Wagon) => void
  onUnhook: (n: number) => void
}

export function DrawerView({ which, away, tool, land, wagons, onPick, onHang, onUnhook }: DrawerProps) {
  const shut = away ? 'away' : ''
  if (which === 'wagons')
    return (
      <div className={`rail-drawer wagons ${shut}`} role="group" aria-label="Wagons">
        <div className="rail-train">
          <span>
            <WagonIcon wagon="engine" />
          </span>
          {wagons.map((wagon, n) => (
            <button key={`${n} ${wagon}`} onClick={() => onUnhook(n)} aria-label={`Take off: ${PICK_NAMES[wagon]}`}>
              <WagonIcon wagon={wagon} />
              <i>
                <Icon name="close" />
              </i>
            </button>
          ))}
          {Array.from({ length: MOST_WAGONS - wagons.length }, (_, n) => (
            <BuffersIcon key={n} />
          ))}
        </div>
        <div className="rail-picks">
          {WAGONS.map((wagon) => (
            <button
              key={wagon}
              className="rail-pick"
              onClick={() => onHang(wagon)}
              aria-label={PICK_NAMES[wagon]}
              disabled={wagons.length >= MOST_WAGONS}
            >
              <WagonIcon wagon={wagon} />
              <i>
                <Icon name="plus" />
              </i>
            </button>
          ))}
        </div>
      </div>
    )
  return (
    <div
      className={`rail-drawer ${which} ${shut}`}
      role="group"
      aria-label={which === 'stations' ? 'Stations' : 'The land'}
    >
      <div className="rail-picks">
        {(which === 'stations' ? PLACES : LAND_PICKS).map((pick) => (
          <button
            key={pick}
            className={`rail-pick ${tool === pick ? 'on' : ''} ${land.things.some(({ kind }) => kind === pick) && isPlace(pick) ? 'there' : ''}`}
            data-pick={pick}
            onClick={({ detail }) => detail === 0 && onPick(pick)}
            aria-label={pickName(pick)}
            aria-pressed={tool === pick}
          >
            <PickArt pick={pick} />
          </button>
        ))}
      </div>
    </div>
  )
}

const LAND_NAMES: Record<LandId, string> = {
  ring: 'A ring',
  eight: 'A figure of eight',
  river: 'A river and a hill',
  mine: 'My railway',
  more: 'My second railway',
  third: 'My third railway',
}

/** All the railways to choose from. */
export function Shelf({
  lands,
  at,
  says,
  onPick,
}: {
  lands: Record<LandId, Land>
  at: LandId
  says: string
  onPick: (id: LandId) => void
}) {
  return (
    <div className="rail-shelf" role="group" aria-label={says}>
      {LAND_IDS.map((id) => (
        <button
          key={id}
          className={`rail-tile ${id === at ? 'on' : ''}`}
          onClick={() => onPick(id)}
          aria-label={LAND_NAMES[id]}
          aria-pressed={id === at}
        >
          <SmallLand land={lands[id]} />
          {!lands[id].rails.some((rails) => rails > 0) && <Icon name="plus" />}
        </button>
      ))}
    </div>
  )
}
