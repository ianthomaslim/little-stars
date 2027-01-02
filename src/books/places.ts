/** The places the books are set in (drawn in Backdrop.tsx). */
export const BACKDROPS = [
  'meadow',
  'savanna',
  'wood',
  'garden',
  'field',
  'room',
  'kitchen',
  'bedroom',
  'bedtime',
  'sunset',
  'nightsea',
  'night',
  'nightsky',
  'lake',
  'village',
  'villagenight',
  'kampung',
  'kampungnight',
  'river',
  'shore',
  'street',
  'sea',
  'darksea',
  'space',
  'moonland',
  // The school of Good Friends (drawn in friends/PlaceArt.tsx).
  'schoolgate',
  'schoolyard',
  'classroom',
  'canteen',
  // The lake of The Ugly Duckling through the year, and the farm.
  'lakespring',
  'lakeautumn',
  'lakewinter',
  'farmyard',
  // High up, the way from the hills to the sea, and streams.
  'highsky',
  'seaandhills',
  'hillstream',
  // The tadpoles: a pond, cut through the middle
  'pond',
  // A market in the morning.
  'pasar',
  // A house with tiles on its roof, a room without light, and the bank of a river.
  'rooftop',
  'rooftopnight',
  'darkroom',
  'roomnight',
  'fishing',
  // Stone Soup, and Jack and the Beanstalk.
  'hamlet',
  'hamletnight',
  'cloudland',
  'gianthall',
] as const
export type BackdropId = (typeof BACKDROPS)[number]
