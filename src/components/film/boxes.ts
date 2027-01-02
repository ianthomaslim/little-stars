/** The box each thing of the films is drawn in, as for the things of the books. */
export const BOXES = {
  filmcake: '0 -12 120 104',
  filmcut: '0 -12 120 104',
  filmblocks: '0 0 170 62',
  filmhalf: '0 0 150 110',
  filmtower: '0 0 70 190',
  filmcanvas: '0 0 120 150',
  filmsketch: '0 0 120 150',
  filmpainting: '0 0 120 150',
  filmsnow: '0 0 160 60',
  filmballs: '0 0 150 110',
} as const
export type FilmProp = keyof typeof BOXES
export const isFilmProp = (id: string): id is FilmProp => Object.hasOwn(BOXES, id)
