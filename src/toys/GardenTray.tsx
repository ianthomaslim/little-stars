/** The tray of the garden, with its tools and packets of seeds, and what she has in her hand. */
import { memo } from 'react'
import { CanArt, PacketArt, SpadeArt } from './GardenArt'
import { TOOLS, toolName, type Tool } from './gardentools'

const ToolArt = ({ tool }: { tool: Tool }) =>
  tool === 'can' ? <CanArt /> : tool === 'spade' ? <SpadeArt /> : <PacketArt seed={tool} />

type TrayProps = {
  /** The one that the next tap in the garden uses. */
  armed: Tool | null
  onKey: (tool: Tool) => void
}

export const Tray = ({ armed, onKey }: TrayProps) => (
  <div className="gar-tray" role="group" aria-label="Seeds and tools">
    {TOOLS.map((tool) => (
      <button
        key={tool}
        className={`gar-pick ${tool} ${armed === tool ? 'on' : ''}`}
        data-tool={tool}
        aria-label={toolName(tool)}
        aria-pressed={armed === tool}
        // A finger or a mouse is dealt with by the whole garden; this is for the keyboard.
        onClick={({ detail }) => detail === 0 && onKey(tool)}
      >
        <span>
          <ToolArt tool={tool} />
        </span>
      </button>
    ))}
  </div>
)

/** Follows the finger: its place is set from outside. */
export const Ghost = memo(function Ghost({ tool, hold }: { tool: Tool; hold: (ghost: HTMLElement | null) => void }) {
  return (
    <span ref={hold} className={`gar-ghost ${tool === 'can' || tool === 'spade' ? tool : 'seed'}`}>
      <span>
        <ToolArt tool={tool} />
      </span>
    </span>
  )
})
