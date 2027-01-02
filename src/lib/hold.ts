/**
 * From here on the element gets everything that the finger does, also when it slides off it. Where the finger has left
 * the glass in the meantime the browser throws an error: that is no reason to forget the rest of what a touch does.
 */
export function holdOn(element: Element | null | undefined, pointerId: number): void {
  try {
    element?.setPointerCapture?.(pointerId)
  } catch {
    // The finger is gone already.
  }
}
