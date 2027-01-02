/**
 * The islands of Indonesia, simplified for a small map, and who and what comes from there. Only what is at home on one
 * of the islands and nowhere else in the game: an elephant that says it is from Sumatra, and no orang utan that could
 * live on two of them without saying which. Everything here is said in Bahasa Indonesia.
 */
import { plain } from './kalimat'

/** From west to east, as far as that goes. */
export const PULAU_IDS = ['sumatra', 'jawa', 'bali', 'kalimantan', 'sulawesi', 'nusa', 'maluku', 'papua'] as const
export type PulauId = (typeof PULAU_IDS)[number]

/** Somewhere on the map: degrees to the east, and to the north. */
export type Point = readonly [east: number, north: number]

/**
 * The map is folded in the middle: on a tall screen its eastern half lies below the western one. What is east of the
 * fold has moved a little, and the small islands are larger than they are, so that there is room for a finger.
 */
export const FOLD = 119.6
export const MAP = { west: 94.4, east: 143.2, north: 7.4, south: -10.8 } as const
/** The eastern half has empty sea at its top, which a tall screen does not need. */
export const EAST_NORTH = 3.6

type Pulau = {
  /** As it is written, and as it is said. */
  name: string
  /** One outline for each island that belongs to it. */
  land: readonly (readonly Point[])[]
  /** What lies behind a border: the same island, in a paler colour. */
  pale?: readonly (readonly Point[])[]
  /** Where the boat comes to. */
  dock: Point
  /** Where its sign stands, and whoever lives there. */
  sign: Point
  /** Somebody small: a tap near it is meant for it. */
  small?: number
}

export const PULAU: Record<PulauId, Pulau> = {
  sumatra: {
    name: 'Sumatra',
    land: [
      [
        [95.3, 5.7],
        [97.5, 5.2],
        [98.8, 3.7],
        [100.4, 2.6],
        [101.6, 1.7],
        [103.1, 0.5],
        [103.8, -1],
        [105.9, -2.9],
        [105.9, -5.7],
        [104.5, -5.8],
        [102.3, -3.9],
        [100.9, -2.2],
        [100.2, -0.7],
        [98.8, 1.6],
        [97.4, 3],
        [95.8, 4.3],
      ],
      [
        [97.2, 1.4],
        [97.9, 0.9],
        [97.7, 0.6],
        [97, 1.1],
      ],
      [
        [98.9, -1],
        [99.4, -1.8],
        [99, -1.9],
        [98.6, -1.2],
      ],
      [
        [105.3, -1.6],
        [106.3, -2],
        [106.8, -2.9],
        [106, -2.6],
      ],
    ],
    dock: [103.9, 2.2],
    sign: [101.6, -0.9],
  },
  jawa: {
    name: 'Jawa',
    land: [
      [
        [105.3, -6.9],
        [106.1, -6],
        [107.3, -6],
        [108.5, -6.6],
        [110.3, -6.9],
        [110.9, -6.3],
        [111.7, -6.7],
        [112.8, -7.2],
        [114.2, -7.8],
        [114.3, -8.7],
        [112.5, -8.5],
        [110.5, -8.3],
        [108.5, -7.9],
        [106.6, -7.5],
      ],
      [
        [112.9, -6.8],
        [114.1, -6.8],
        [114, -7.1],
        [112.9, -7.1],
      ],
    ],
    dock: [109.2, -5.4],
    sign: [109.6, -7.4],
  },
  bali: {
    name: 'Bali',
    land: [
      [
        [115.1, -8.2],
        [116.3, -7.9],
        [117.4, -8.5],
        [116.4, -9.5],
        [115.7, -9],
      ],
    ],
    dock: [116.5, -7],
    sign: [116.3, -8.7],
    small: 1.3,
  },
  kalimantan: {
    name: 'Kalimantan',
    land: [
      [
        [109.5, 1.9],
        [110.6, 0.9],
        [112.1, 1.1],
        [113.3, 1.4],
        [114.5, 1.6],
        [115.3, 2.9],
        [115.9, 4.2],
        [117.6, 4.1],
        [117.7, 3.1],
        [118, 2.1],
        [118.9, 1],
        [117.6, 0.2],
        [117.4, -0.9],
        [116.4, -1.9],
        [116.3, -3.3],
        [114.8, -4.1],
        [113.4, -3.2],
        [111.8, -3.4],
        [110.3, -2.8],
        [109.9, -1.3],
        [109.1, -0.1],
        [108.9, 1.2],
      ],
    ],
    pale: [
      [
        [109.5, 1.9],
        [111.3, 2.4],
        [113, 3.2],
        [114, 4.5],
        [115.4, 5.3],
        [116.8, 6.8],
        [117.8, 6],
        [119, 5.1],
        [117.9, 4.3],
        [117.6, 4.1],
        [116.4, 2.5],
        [113.5, 0.9],
        [110.6, 0.6],
      ],
    ],
    dock: [113.2, -4.6],
    sign: [114, -0.9],
  },
  sulawesi: {
    name: 'Sulawesi',
    land: [
      [
        [120.5, 0.7],
        [121.5, 1.2],
        [123.8, 0.9],
        [125.2, 1.7],
        [125.6, 1.4],
        [124.6, 0.3],
        [122.2, 0.3],
        [121, 0.2],
        [121, -0.9],
        [121.8, -1.2],
        [123.6, -0.6],
        [124.1, -0.9],
        [122.8, -1.8],
        [122.6, -2.3],
        [123.4, -3.3],
        [123.7, -4.5],
        [122.9, -4.9],
        [122.2, -3.4],
        [121.5, -2.9],
        [121.4, -4],
        [121.3, -5.6],
        [120.4, -5.6],
        [120.3, -4],
        [119.9, -3],
        [120.3, -1.5],
        [120.4, -0.2],
      ],
    ],
    dock: [124.2, -2.3],
    sign: [121.6, -2.1],
  },
  nusa: {
    name: 'Nusa Tenggara',
    land: [
      [
        [120, -8],
        [120.9, -8],
        [120.8, -8.8],
        [120, -8.7],
      ],
      [
        [121.3, -8.2],
        [122.3, -7.9],
        [123.2, -8.2],
        [123, -8.9],
        [121.7, -8.9],
      ],
      [
        [123.7, -8.3],
        [125, -8.1],
        [126.6, -8],
        [126.5, -8.6],
        [124.8, -8.9],
        [123.8, -8.8],
      ],
      [
        [122.4, -9.7],
        [123.6, -9.6],
        [124.2, -10.3],
        [123.2, -10.4],
      ],
      [
        [126, -10.5],
        [126.2, -9.8],
        [127.6, -9],
        [127.9, -9.4],
        [127.1, -10.2],
      ],
    ],
    pale: [
      [
        [127.6, -9],
        [128.9, -8.5],
        [129.8, -8.5],
        [129, -9.2],
        [127.9, -9.4],
      ],
    ],
    dock: [124.4, -7],
    sign: [124.4, -9],
    small: 0.6,
  },
  maluku: {
    name: 'Maluku',
    land: [
      [
        [128.6, 2.1],
        [129.2, 1.5],
        [129, 0.9],
        [130, 1.1],
        [129.9, 0.7],
        [129.1, 0.3],
        [129.8, -0.3],
        [129, -0.5],
        [128.6, -0.9],
        [128.5, 0.3],
      ],
      [
        [126.9, -3.2],
        [127.9, -3.1],
        [128, -3.8],
        [127.1, -3.9],
      ],
      [
        [128.8, -3.1],
        [130.2, -2.8],
        [131.7, -3.2],
        [131.6, -3.7],
        [130, -3.4],
        [128.9, -3.6],
      ],
      [
        [131.9, -7],
        [132.5, -7.3],
        [132.2, -8.1],
        [131.7, -7.8],
      ],
      [
        [135.2, -5.9],
        [135.8, -6],
        [135.7, -7],
        [135.1, -6.9],
      ],
    ],
    dock: [130.4, -5],
    sign: [129, -1.9],
    small: 0.5,
  },
  papua: {
    name: 'Papua',
    land: [
      [
        [131.9, -0.9],
        [133.4, -0.4],
        [134.9, -0.8],
        [135.2, -2.3],
        [135.9, -3.3],
        [137.1, -2.3],
        [138.5, -1.6],
        [140, -2.1],
        [141.6, -2.7],
        [141.7, -6],
        [141.6, -9.1],
        [139.9, -8.3],
        [138.4, -8.4],
        [139.3, -7],
        [138.6, -5.5],
        [136.5, -4.6],
        [134.5, -4],
        [133.4, -4.1],
        [133.1, -3],
        [134.3, -2.4],
        [132.8, -2.2],
      ],
    ],
    pale: [
      [
        [141.5, -2.6],
        [143, -3.1],
        [146, -4.5],
        [146, -9.5],
        [143, -9.1],
        [141.5, -9.1],
        [141.5, -6],
      ],
    ],
    dock: [137.3, -0.7],
    sign: [138.2, -3.9],
  },
}

// ------------------------------------------------------------- who and what is from there

/**
 * Somebody who can be brought home. `aku` is how they say who they are. Some have cousins on another island too: that
 * one is never among the islands to choose from (`juga`).
 */
export const WARGA = {
  harimau: { pulau: 'sumatra', aku: 'harimau sumatra', means: 'the Sumatran tiger' },
  gajah: { pulau: 'sumatra', aku: 'gajah sumatra', means: 'the Sumatran elephant' },
  badak: { pulau: 'jawa', aku: 'badak jawa', means: 'the Javan rhino' },
  jalak: { pulau: 'bali', aku: 'burung jalak bali', means: 'the Bali starling' },
  bekantan: { pulau: 'kalimantan', aku: 'bekantan', means: 'the proboscis monkey' },
  orangutan: { pulau: 'kalimantan', aku: 'orang utan', means: 'the orang-utan', juga: ['sumatra'] },
  tarsius: { pulau: 'sulawesi', aku: 'tarsius', means: 'the tarsier', juga: ['sumatra', 'kalimantan'] },
  anoa: { pulau: 'sulawesi', aku: 'anoa', means: 'the anoa, a tiny buffalo' },
  komodo: { pulau: 'nusa', aku: 'komodo', means: 'the Komodo dragon' },
  kakatua: { pulau: 'maluku', aku: 'burung kakatua maluku', means: 'the Moluccan cockatoo' },
  cenderawasih: { pulau: 'papua', aku: 'burung cenderawasih', means: 'the bird of paradise', juga: ['maluku'] },
  kanguru: { pulau: 'papua', aku: 'kanguru pohon', means: 'the tree kangaroo' },
} as const satisfies Record<string, { pulau: PulauId; aku: string; means: string; juga?: readonly PulauId[] }>
export type WargaId = keyof typeof WARGA
export const WARGA_IDS = Object.keys(WARGA) as WargaId[]
export const jugaDi = (who: WargaId): readonly PulauId[] => {
  const one: { pulau: PulauId; juga?: readonly PulauId[] } = WARGA[who]
  return one.juga ?? []
}

/** Whoever says hello on each island, also when she has sailed to the wrong one. */
export const TUAN_RUMAH: Record<PulauId, WargaId> = {
  sumatra: 'harimau',
  jawa: 'badak',
  bali: 'jalak',
  kalimantan: 'bekantan',
  sulawesi: 'tarsius',
  nusa: 'komodo',
  maluku: 'kakatua',
  papua: 'cenderawasih',
}

/** Houses, food and music, and a whole sentence for each: where it belongs. */
export const HARTA_PULAU = {
  gadang: { pulau: 'sumatra', ini: 'rumah gadang', asal: 'Rumah gadang ada di Sumatra.', means: 'a horn-roofed house' },
  rendang: { pulau: 'sumatra', ini: 'rendang', asal: 'Rendang berasal dari Sumatra.', means: 'rendang' },
  borobudur: {
    pulau: 'jawa',
    ini: 'Candi Borobudur',
    asal: 'Candi Borobudur ada di Jawa.',
    means: 'the temple Borobudur',
  },
  monas: {
    pulau: 'jawa',
    ini: 'Monas',
    asal: 'Monas ada di Jakarta, di Pulau Jawa.',
    means: 'the monument in Jakarta',
  },
  angklung: { pulau: 'jawa', ini: 'angklung', asal: 'Angklung berasal dari Jawa.', means: 'bamboo music' },
  pura: { pulau: 'bali', ini: 'pura', asal: 'Pura di tepi danau ini ada di Bali.', means: 'a temple by a lake' },
  kecak: { pulau: 'bali', ini: 'tari kecak', asal: 'Tari kecak berasal dari Bali.', means: 'the kecak dance' },
  betang: { pulau: 'kalimantan', ini: 'rumah betang', asal: 'Rumah betang ada di Kalimantan.', means: 'a longhouse' },
  pasar: {
    pulau: 'kalimantan',
    ini: 'pasar terapung',
    asal: 'Pasar terapung ada di Kalimantan.',
    means: 'a market on boats',
  },
  tongkonan: {
    pulau: 'sulawesi',
    ini: 'rumah tongkonan',
    asal: 'Rumah tongkonan ada di Sulawesi.',
    means: 'a house with a roof like a boat',
  },
  pinisi: {
    pulau: 'sulawesi',
    ini: 'perahu pinisi',
    asal: 'Perahu pinisi berasal dari Sulawesi.',
    means: 'a pinisi ship',
  },
  kelimutu: {
    pulau: 'nusa',
    ini: 'danau tiga warna',
    asal: 'Danau tiga warna ada di Nusa Tenggara.',
    means: 'the lakes in three colours',
  },
  sasando: { pulau: 'nusa', ini: 'sasando', asal: 'Sasando berasal dari Nusa Tenggara.', means: 'a harp of palm leaf' },
  cengkih: { pulau: 'maluku', ini: 'cengkih', asal: 'Cengkih berasal dari Maluku.', means: 'cloves' },
  pala: { pulau: 'maluku', ini: 'pala', asal: 'Pala berasal dari Maluku.', means: 'nutmeg' },
  honai: { pulau: 'papua', ini: 'rumah honai', asal: 'Rumah honai ada di Papua.', means: 'a round, warm house' },
  noken: { pulau: 'papua', ini: 'noken', asal: 'Noken berasal dari Papua.', means: 'a knotted bag' },
} as const satisfies Record<string, { pulau: PulauId; ini: string; asal: string; means: string }>
export type HartaId = keyof typeof HARTA_PULAU
export const HARTA_IDS = Object.keys(HARTA_PULAU) as HartaId[]

export type Muatan = WargaId | HartaId
export const isWarga = (id: Muatan): id is WargaId => id in WARGA
export const pulauOf = (id: Muatan): PulauId => (isWarga(id) ? WARGA[id].pulau : HARTA_PULAU[id].pulau)

export const ARAH = {
  utara: { dx: 0, dy: 1, di: 'di atas', means: 'north' },
  timur: { dx: 1, dy: 0, di: 'di kanan', means: 'east' },
  selatan: { dx: 0, dy: -1, di: 'di bawah', means: 'south' },
  barat: { dx: -1, dy: 0, di: 'di kiri', means: 'west' },
} as const
export type Arah = keyof typeof ARAH
export const ARAH_IDS = Object.keys(ARAH) as Arah[]

// ------------------------------------------------------------- what is said

const nama = (id: PulauId) => PULAU[id].name

export const ayoKe = (id: PulauId): string => `Ayo berlayar ke ${nama(id)}!`
export const iniPulau = (id: PulauId): string => `Ini ${nama(id)}.`
export const sampaiDi = (id: PulauId): string => `Hore, kita sampai di ${nama(id)}!`
export const akuSiapa = (id: WargaId): string => `Aku ${WARGA[id].aku}.`
export const rumahkuDi = (id: PulauId): string => `Rumahku di ${nama(id)}.`
export const iniApa = (id: HartaId): string => `Ini ${HARTA_PULAU[id].ini}.`
export const asalnya = (id: HartaId): string => HARTA_PULAU[id].asal
export const mulaMula = (id: PulauId): string => `Mula-mula ke ${nama(id)},`
export const laluKe = (id: PulauId): string => `lalu ke ${nama(id)}!`
export const berlayarKe = (arah: Arah): string => `Ayo berlayar ke ${arah}!`
export const arahDi = (arah: Arah): string => `${arah[0].toUpperCase()}${arah.slice(1)} itu ${ARAH[arah].di}.`

/** What an animal says itself. Everything else is said by Twinkle, the mate on board. */
export const KATA_TAMU = {
  gambar: 'Ini gambar rumahku. Di mana, ya?',
  rumah: 'Di mana rumahku, ya?',
  makasih: 'Terima kasih, Kapten!',
  pulang: 'Hore, aku sudah di rumah!',
} as const
/** What Twinkle says to her, the captain. */
export const KATA_KAPTEN = {
  asal: 'Dari mana asalnya?',
  baca: 'Ada surat untukmu, Kapten! Coba baca.',
  ketuk: 'Ketuk pulaunya!',
  bersama: 'Ayo, kita cari bersama!',
  ini: 'Di sini!',
  hebat: 'Hebat, Kapten!',
  paspor: 'Ini paspormu. Ketuk gambarnya!',
  selesai: 'Hore! Kita sudah keliling Nusantara!',
} as const

/** Who says it: `guest` is the animal on board, in a small, light voice. */
export type Ucapan = { text: string; who?: 'guest' }
export const pulauClip = (text: string): string => `d-${plain(text)}`

/** Every sentence of the journey, for the recordings. */
export const PULAU_CLIPS: readonly { clip: string; tongue: 'id'; text: string; who?: 'guest' }[] = [
  ...[
    ...PULAU_IDS.flatMap((id) => [ayoKe(id), iniPulau(id), sampaiDi(id), mulaMula(id), laluKe(id)]),
    ...HARTA_IDS.flatMap((id) => [iniApa(id), asalnya(id)]),
    ...ARAH_IDS.flatMap((arah) => [berlayarKe(arah), arahDi(arah)]),
    ...Object.values(KATA_KAPTEN),
  ].map((text) => ({ text })),
  ...[...WARGA_IDS.map(akuSiapa), ...PULAU_IDS.map(rumahkuDi), ...Object.values(KATA_TAMU)].map((text) => ({
    text,
    who: 'guest' as const,
  })),
].map((one) => ({ clip: pulauClip(one.text), tongue: 'id', ...one }))

// ------------------------------------------------------------- finding the way

export const inside = (x: number, y: number, ring: readonly Point[]): boolean => {
  let within = false
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within
  })
  return within
}
const toLine = (x: number, y: number, [ax, ay]: Point, [bx, by]: Point): number => {
  const long = (bx - ax) ** 2 + (by - ay) ** 2
  const t = long === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long))
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))
}

/** The island that a tap is meant for: the nearest one, and nothing when it is far out at sea. */
export function pulauAt(east: number, north: number, reach = 2.6): PulauId | null {
  let best: PulauId | null = null
  let least = reach
  for (const id of PULAU_IDS) {
    const { land, pale = [], small = 0 } = PULAU[id]
    for (const ring of [...land, ...pale]) {
      const far = inside(east, north, ring)
        ? -small - 0.01
        : Math.min(...ring.map((one, i) => toLine(east, north, one, ring[(i + 1) % ring.length]))) - small
      if (far < least) [best, least] = [id, far]
    }
  }
  return best
}

/** An outline as a soft curve through all of its points, for a picture where one degree is one unit and north is up. */
export function pathOf(ring: readonly Point[], round = 0.16): string {
  const at = (i: number) => ring[(i + ring.length) % ring.length]
  const n = (v: number) => Number(v.toFixed(2))
  const [x0, y0] = ring[0]
  return (
    `M${n(x0)} ${n(-y0)}` +
    ring
      .map((_, i) => {
        const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
        return `C${n(bx + (cx - ax) * round)} ${n(-(by + (cy - ay) * round))} ${n(cx - (dx - bx) * round)} ${n(
          -(cy - (dy - by) * round),
        )} ${n(cx)} ${n(-cy)}`
      })
      .join('') +
    'Z'
  )
}

/** The box round an island, for a picture of its outline alone. */
export function boxOf(id: PulauId, margin = 0.8): string {
  const points = PULAU[id].land.flat()
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => -y)]
  const [left, top] = [Math.min(...xs) - margin, Math.min(...ys) - margin]
  return [left, top, Math.max(...xs) + margin - left, Math.max(...ys) + margin - top].map((v) => v.toFixed(1)).join(' ')
}
