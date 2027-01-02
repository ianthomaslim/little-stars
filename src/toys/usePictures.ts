/** The flowers, fruit, cakes and cookies that come into a finished pot, once the browser has them. */
import { useState } from 'react'
import { emojiUrl } from '../data/emoji'
import { useMount } from '../lib/hooks'
import { FILLED, type Pictures } from './potpaint'

export function usePictures(): Pictures {
  const [pictures, setPictures] = useState<Pictures>({})
  useMount(() => {
    let wanted = true
    for (const name of FILLED) {
      const picture = new Image()
      // Drawn on a canvas, a picture needs a size of its own.
      picture.width = 256
      picture.height = 256
      picture.onload = () => {
        if (wanted) setPictures((seen) => ({ ...seen, [name]: picture }))
      }
      picture.src = emojiUrl(name)
    }
    return () => {
      wanted = false
    }
  })
  return pictures
}
