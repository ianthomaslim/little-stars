/** The few line icons the app needs, drawn to match the chunky rounded style. */

const PATHS = {
  home: 'M4 11.5 12 4l8 7.5M6.5 10v9.5h4v-5h3v5h4V10',
  back: 'M14.5 5 7.5 12l7 7',
  next: 'M9.5 5l7 7-7 7',
  rewind: 'M5 12a7 7 0 1 0 2.3-5.2M5 4.5v3.8h3.8',
  speaker: 'M4 9.5v5h3.5L12 18V6L7.5 9.5H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  replay: 'M19 12a7 7 0 1 1-2.3-5.2M19 4.5v3.8h-3.8',
  play: 'M8 5.5v13l10.5-6.5z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  minus: 'M6 12h12',
  plus: 'M12 6v12M6 12h12',
  backspace: 'M9 6h10v12H9l-5-6zM12.5 9.5l5 5M17.5 9.5l-5 5',
  book: 'M5 5.5h6a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 0 11 16.5H5zM19 5.5h-3a2.5 2.5 0 0 0-2.5 2.5v11a2.5 2.5 0 0 1 2.5-2.5h3z',
  undo: 'M8.5 6 4 10.5 8.5 15M4 10.5h9.5a5 5 0 0 1 0 10H10',
  page: 'M6.5 3.5H14l4 4v13H6.5zM14 3.5v4h4',
  eraser: 'M4.5 14.5 13 6l6 6-6.5 6.5H8.5zM9.5 9.5l6 6M5 20.5h14',
  brush:
    'M20 4l-8.5 8.5M11.5 12.5a3.3 3.3 0 0 1 2.2 4.6c-1.3 2.7-5.6 3.4-9.5 2.6 1.7-1 2-2.4 2.2-3.9a3.7 3.7 0 0 1 5.1-3.3z',
  pot: 'M10.5 3.5l7 7-6.4 6.4a2 2 0 0 1-2.8 0L4.1 12.7a2 2 0 0 1 0-2.8zM4 11.3h12.6M19.6 14.2c1 1.4 1.5 2.4 1.5 3.3a1.5 1.5 0 0 1-3 0c0-.9.5-1.9 1.5-3.3z',
  flip: 'M12 4v16M8 8.5 4 12l4 3.5M16 8.5l4 3.5-4 3.5',
  putback: 'M12 3.5v9M8 9l4 4 4-4M4 14v5.5h16V14',
  save: 'M12 4v10.5M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
  eat: 'M6.5 3.5v5a2.75 2.75 0 0 0 5.5 0v-5M9.25 3.5v17M17.5 20.5V14H15c0-5.5.8-8.8 2.5-10.5z',
  music:
    'M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 17.5zM19 15.5a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 19 15.5z',
  moon: 'M19.5 14.6A8 8 0 1 1 9.4 4.5a6.6 6.6 0 0 0 10.1 10.1z',
  sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M18.5 5.5l-1.3 1.3M6.8 17.2l-1.3 1.3',
  eye: 'M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6zM12 9.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z',
  print: 'M7 9V4h10v5M7 17H4.5v-8h15v8H17M7 14h10v6H7z',
  frame: 'M12 3 7 7.5M12 3l5 4.5M4.5 7.5h15v12h-15zM7.5 16.5l3.2-3.7 2.5 2.5 1.5-1.5 2 2.7',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, filled = false }: { name: IconName; filled?: boolean }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={PATHS[name]}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** A five-point star, used for progress and rewards. */
export function Star({ on = true, className }: { on?: boolean; className?: string }) {
  return (
    <svg
      className={`star ${on ? 'star-on' : 'star-off'} ${className ?? ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  )
}
