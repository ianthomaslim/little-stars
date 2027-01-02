/**
 * How small hands use glass, for the whole app at once.
 *
 * - They tap twice: the second tap must not land on whatever the next screen has in the same place.
 * - They hold the tablet with a thumb on the glass: browsers then make no click of the tap of another finger.
 * - A palm rests on the paper: the finger that draws is the one that comes after it.
 * - Now and then a device forgets to say that a finger has left: nothing may wait for that finger for ever.
 */

/** A new screen takes no taps for this long in the place where the last tap was. */
export const SETTLE_MS = 500
/** The same place, for small fingers. */
const SAME_PX = 80
/** A finger that has moved less than this is resting. */
const STILL_PX = 14
/** A tap is over by then. */
const TAP_MS = 900
/** A click that the browser makes after all, for a tap that has had its answer. */
const AGAIN_MS = 400

type Down = { target: Element; x: number; y: number; at: number; moved: boolean; primary: boolean }

const down = new Map<number, Down>()
let quietUntil = 0
/** The last tap, and the one that the quiet is about. */
type Tap = { x: number; y: number; at: number }
let last: Tap | null = null
let spot: Tap | null = null
let answered = -Infinity
let clicked = -Infinity

/** A screen has just come up: what is left of the last tap is not meant for it. */
export function settle(ms = SETTLE_MS): void {
  const now = performance.now()
  quietUntil = now + ms
  // Without a tap just before (the device's Back button) there is no second half of it to wait for.
  spot = last && now - last.at < TAP_MS ? last : null
}

const quiet = ({ clientX, clientY }: MouseEvent): boolean =>
  performance.now() < quietUntil && !!spot && Math.hypot(clientX - spot.x, clientY - spot.y) < SAME_PX
const note = ({ clientX, clientY }: MouseEvent) => {
  last = { x: clientX, y: clientY, at: performance.now() }
}

/** To the thing it was on, the finger has gone. */
function lift(id: number, { target, x, y }: Down): void {
  down.delete(id)
  target.dispatchEvent(
    new PointerEvent('pointercancel', {
      pointerId: id,
      pointerType: 'touch',
      clientX: x,
      clientY: y,
      bubbles: true,
    }),
  )
}

function onDown(event: PointerEvent): void {
  if (!event.isTrusted) return
  if (quiet(event)) {
    event.stopPropagation()
    return
  }
  note(event)
  if (event.pointerType !== 'touch' || !(event.target instanceof Element)) return
  // The first finger on the glass: all the others have gone, whatever was heard of them.
  if (event.isPrimary) for (const [id, other] of down) lift(id, other)
  // On a sheet to draw on, a hand that only rests there makes way for the next finger.
  const sheet = event.target.closest('[data-draw]')
  if (sheet) for (const [id, other] of down) if (!other.moved && sheet.contains(other.target)) lift(id, other)
  down.set(event.pointerId, {
    target: event.target,
    x: event.clientX,
    y: event.clientY,
    at: performance.now(),
    moved: false,
    primary: event.isPrimary,
  })
}

function onMove(event: PointerEvent): void {
  const finger = down.get(event.pointerId)
  if (finger && Math.hypot(event.clientX - finger.x, event.clientY - finger.y) > STILL_PX) finger.moved = true
}

function onUp(event: PointerEvent): void {
  const finger = down.get(event.pointerId)
  if (!finger || !event.isTrusted) return
  down.delete(event.pointerId)
  if (event.type !== 'pointerup' || finger.primary || finger.moved) return
  if (performance.now() - finger.at > TAP_MS) return
  // Only beside a finger that rests: while the other one is drawing or carrying something, this is no tap.
  const others = [...down.values()]
  if (others.length === 0 || others.some((other) => other.moved)) return
  const on = document.elementFromPoint(event.clientX, event.clientY)
  if (!on || !(on === finger.target || finger.target.contains(on) || on.contains(finger.target))) return
  const lifted = performance.now()
  // After everything else that hears of the finger going up.
  setTimeout(() => {
    if (!on.isConnected || quiet(event) || clicked >= lifted) return
    on.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        clientX: event.clientX,
        clientY: event.clientY,
        detail: 1,
      }),
    )
    answered = performance.now()
  })
}

function onClick(event: MouseEvent): void {
  // A click without a finger comes from a keyboard or a screen reader.
  if (!event.isTrusted || event.detail === 0) return
  if (quiet(event) || performance.now() - answered < AGAIN_MS) {
    event.stopPropagation()
    event.preventDefault()
  } else {
    clicked = performance.now()
    note(event)
  }
}

export function watchFingers(): void {
  window.addEventListener('pointerdown', onDown, true)
  window.addEventListener('pointermove', onMove, true)
  window.addEventListener('pointerup', onUp, true)
  window.addEventListener('pointercancel', onUp, true)
  window.addEventListener('click', onClick, true)
}
