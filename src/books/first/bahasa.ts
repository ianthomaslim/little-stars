/**
 * The first books in Bahasa Indonesia that she reads herself. She speaks the language, and its words are written just as
 * they sound: a word that she taps is taken apart into its syllables, to-pi. The first has open syllables only, then come
 * endings, and at last long words with ng and ny.
 */
import type { RawBook } from '../book'

const TOPI: RawBook = {
  id: 'topi',
  row: 'first',
  lang: 'id',
  title: 'Topi Sapi',
  colour: '#e8783c',
  cast: {
    sapi: { called: 'Sapi', art: 'cow', voice: 'small' },
    singa: { called: 'Singa', art: 'lion', voice: 'deep' },
  },
  called: { hat: 'Topi', cap: 'Topi' },
  cover: ['meadow', 'sapi:cheer 50 93 70, hat 50 47 24'],
  pages: [
    ['meadow', 'sapi:wave 50 92 66 bob', 'Ini Sapi.'],
    ['meadow', 'sapi:hold 50 92 66 bob, hat 50 62 20 bob', 'Sapi punya topi baru.'],
    ['meadow', 'sapi:cheer 50 92 66 bob, hat 50 49 23 bob', 'Topi itu lucu sekali!'],
    ['field', 'sapi:raise 24 92 60 shake, hat 76 40 22 float', 'Lalu topi itu lari!'],
    ['wood', 'sapi:gasp 50 92 64 shake', 'sapi: Mana topi saya?'],
    ['savanna', 'singa:stand 66 92 64 bob, hat 66 49 23 bob, sapi:point 22 93 54', 'Topi itu di kepala Singa!'],
    [
      'savanna',
      'singa:give 64 92 62 bob, hat 42 66 20, sapi:cheer 22 93 54 hop',
      'Singa malu.',
      'singa: Ini topi kamu, Sapi.',
    ],
    [
      'meadow',
      'sapi:give 32 92 58 bob, hat 32 54 20, cap 52 66 18, singa:cheer 74 93 62 hop',
      'sapi: Ini topi baru, Singa!',
    ],
    [
      'meadow',
      'sapi:cheer 30 92 62 hop, hat 30 51 22 hop, singa:cheer 70 92 64 hop, cap 70 48 22 hop',
      'Topi Sapi lucu. Topi Singa juga!',
    ],
  ],
}

const BOLA: RawBook = {
  id: 'bola',
  row: 'first',
  lang: 'id',
  title: 'Mana Bola Budi?',
  colour: '#2f8fd0',
  cast: {
    budi: { called: 'Budi', art: 'boy', voice: 'small' },
    sapi: { called: 'Sapi', art: 'cow', voice: 'twinkle' },
    kera: { called: 'Kera', art: 'monkey', voice: 'twinkle' },
    buaya: { called: 'Buaya', art: 'croc', voice: 'deep' },
  },
  called: { ball: 'Bola', bighill: 'Bukit', tree: 'Pohon' },
  cover: ['meadow', 'budi:raise 34 93 68, ball 70 40 24'],
  pages: [
    ['garden', 'budi:hold 50 92 64 bob, ball 50 66 18 bob', 'Budi punya bola.'],
    ['garden', 'budi:give 32 92 62 bob, ball 64 50 18 hop', 'Bola itu baru.'],
    ['field', 'ball 72 70 18 spin, budi:run 26 92 56 run', 'Lalu bola itu lari!'],
    ['meadow', 'sapi:stand 62 90 64 bob, ball 48 94 16 bob, budi:point 20 94 52', 'Bola di kaki Sapi!'],
    ['wood', 'kera:cheer 62 90 62 hop, ball 62 35 16 hop, budi:raise 20 94 52', 'Bola di kepala Kera!'],
    ['river', 'buaya 58 86 30 bob, ball 30 72 14 bob', 'Bola di gigi Buaya!'],
    ['river', 'budi:hips 20 95 54 shake, buaya 66 86 28 bob, ball 40 74 13 bob', 'budi: Buaya, itu bola saya!'],
    [
      'river',
      'buaya:sad 66 86 28 bob, ball 34 64 14 hop, budi:cheer 18 95 52 hop',
      'Buaya malu.',
      'buaya: Ini bola kamu, Budi.',
    ],
    [
      'river',
      'sapi:cheer 16 95 46 hop, budi:cheer 38 95 48 hop, kera:cheer 60 95 46 hop, <buaya 80 82 18 hop, ball 48 30 14 hop',
      'budi: Kita semua suka bola!',
    ],
  ],
}

const MIMI: RawBook = {
  id: 'mimi',
  row: 'first',
  lang: 'id',
  title: 'Mimi Mau Makan',
  colour: '#8b5bd6',
  cast: {
    mimi: { called: 'Mimi', art: 'cat', voice: 'small', wears: 'scarf-blue' },
    ikan: { called: 'Ikan', art: 'fish', voice: 'twinkle' },
  },
  called: { bread: 'Roti', banana: 'Pisang', smallbowl: 'Nasi', emptybowl: 'Mangkuk', table: 'Meja' },
  cover: ['kitchen', 'mimi:raise 50 88 66, table 50 98 30, emptybowl 50 80 14'],
  pages: [
    ['room', 'mimi:wave 50 92 66 bob', 'Ini Mimi. Mimi kucing lucu.'],
    ['kitchen', 'mimi:sit 50 90 62 bob, emptybowl 74 94 16', 'mimi: Aku mau makan!'],
    ['kitchen', 'mimi:hips 32 92 62 shake, smallbowl 70 92 26', 'Ini nasi. Mimi tidak mau.'],
    ['kitchen', '<mimi:hips 68 92 62 shake, banana 28 92 28', 'Ini pisang. Mimi tidak mau.'],
    ['kitchen', 'mimi:droop 32 92 62 shake, bread 70 92 28', 'Ini roti. Mimi tidak mau.'],
    ['meadow', 'mimi:raise 50 92 66 hop', 'mimi: Mana ikan? Aku mau ikan!'],
    ['river', 'mimi:gasp 20 95 52, ikan 64 74 24 hop', 'ikan: Halo, Mimi! Aku Ikan.'],
    ['river', 'mimi:shy 20 95 52 bob, ikan 64 76 24 bob', 'Ikan itu lucu sekali. Mimi malu.'],
    ['river', 'mimi:give 20 95 52 bob, bread 42 84 16 bob, <ikan 66 76 24 hop', 'mimi: Ikan, kamu mau roti?'],
    [
      'sunset',
      'mimi:hold 32 92 56 bob, bread 32 74 13 bob, ikan 66 88 24 bob, bread 50 90 12',
      'Mimi dan Ikan makan roti.',
    ],
  ],
}

const TIDUR: RawBook = {
  id: 'tidur',
  row: 'first',
  lang: 'id',
  title: 'Beruang Mau Tidur',
  colour: '#4b5bb8',
  cast: {
    beruang: { called: 'Beruang', art: 'bear', voice: 'deep', wears: 'shirt-blue' },
    ayam: { called: 'Ayam', art: 'hen', voice: 'twinkle' },
    kucing: { called: 'Kucing', art: 'cat', voice: 'small', wears: 'dress-pink' },
    bebek: { called: 'Bebek', art: 'duck', voice: 'small' },
  },
  called: {
    bed: 'Tempat tidur',
    blanket: 'Selimut',
    tub: 'Bak mandi',
    tubfront: 'Bak mandi',
    zzz: 'Tidur',
    moonface: 'Bulan',
    star: 'Bintang',
  },
  cover: ['bedtime', 'bed 50 94 60, beruang:nap 25 62 60, blanket 50 94 60, ayam 60 62 24, bebek 80 62 18'],
  pages: [
    ['bedtime', 'beruang:droop 50 92 66 bob', 'Beruang lelah sekali.'],
    ['bedtime', 'bed 50 94 60, beruang:nap 25 64 62 snore, blanket 50 94 60', 'Beruang mau tidur.'],
    [
      'bedtime',
      'bed 42 86 52, beruang:head 20 60 54 shake, blanket 42 86 52, ayam 80 94 40 hop',
      'Ayam datang. Ayam mau menyanyi!',
    ],
    [
      'bedtime',
      'bed 42 86 52, beruang:head 20 60 54 shake, blanket 42 86 52, kucing:cheer 80 95 50 spin',
      'Kucing datang. Kucing mau menari!',
    ],
    [
      'bedtime',
      'bed 40 84 50, beruang:head 19 59 52 shake, blanket 40 84 50, tub 78 97 32, bebek 78 84 24 bob, tubfront 78 97 32',
      'Bebek datang. Bebek mau berenang!',
    ],
    ['bedtime', 'beruang:hips 50 92 68 shake', 'beruang: Tidak! Aku mau tidur!'],
    ['bedtime', 'ayam 24 92 42, kucing:shy 50 92 56, bebek 76 92 32', 'Ayam malu. Kucing malu. Bebek malu.'],
    [
      'bedtime',
      'bed 50 86 54, beruang:nap 27 60 56 snore, blanket 50 86 54, ayam 24 98 28 sway, kucing:sit 52 98 38 sway, bebek 78 98 22 sway',
      'Lalu mereka menyanyi pelan-pelan.',
      'kucing: Nina bobo, oh, nina bobo.',
    ],
    [
      'bedtime',
      'bed 50 94 64, beruang:nap 24 62 62 snore, ayam 46 62 22 snore, kucing:head 62 62 40 snore, bebek 80 62 16 snore, blanket 50 94 64, zzz 52 30 12 float',
      'Beruang tidur. Mereka juga tidur.',
    ],
    [
      'nightsky',
      'moonface 50 74 54 bob, star 16 30 9 twinkle, star 82 26 8 twinkle, star 84 76 9 twinkle',
      'Bulan dan bintang tidak tidur.',
    ],
  ],
}

const MULUT: RawBook = {
  id: 'mulut',
  row: 'first',
  lang: 'id',
  title: 'Mulut Buaya Bau!',
  colour: '#3f9a5a',
  cast: {
    buaya: { called: 'Buaya', art: 'croc', voice: 'deep' },
    bebek: { called: 'Bebek', art: 'duck', voice: 'small' },
    sapi: { called: 'Sapi', art: 'cow', voice: 'small' },
    kera: { called: 'Kera', art: 'monkey', voice: 'cheeky' },
  },
  called: { fish: 'Ikan', bread: 'Roti', shoe: 'Sepatu', bubbles: 'Busa', whoosh: 'Bau' },
  cover: ['river', 'buaya 52 92 42, whoosh 24 50 18'],
  pages: [
    ['river', 'buaya 52 92 42 bob', 'Ini Buaya.'],
    ['river', 'buaya 60 92 40 bob, whoosh 26 66 22 float', 'Mulut Buaya bau sekali!'],
    ['river', 'buaya 66 90 36, <bebek 22 92 30 run', 'Bebek lari.'],
    ['river', 'buaya 68 90 36, <sapi:run 22 95 52 run', 'Sapi juga lari!'],
    ['river', 'buaya:sad 52 92 42 shake', 'Buaya malu.', 'buaya: Mana mereka?'],
    ['river', 'kera:wave 24 95 52 hop, buaya:sad 66 90 36', 'Lalu Kera datang. Kera tidak lari.'],
    [
      'river',
      'kera:point 20 95 52, buaya 64 90 38, fish 50 52 15 bob, bread 72 50 15 bob',
      'kera: Ada ikan di gigi kamu! Ada roti!',
    ],
    ['river', 'kera:gasp 20 95 52 shake, buaya 64 90 38, shoe 62 50 20 hop', 'kera: Ada sepatu juga!'],
    [
      'river',
      'buaya 56 92 42 shake, bubbles 34 62 20 float, bubbles 78 46 15 float, bubbles 52 36 12 float',
      'Lalu Buaya sikat gigi.',
    ],
    ['river', 'kera:cheer 20 95 52 hop, buaya 64 90 40 hop', 'Mulut Buaya tidak bau lagi!'],
    [
      'river',
      'sapi:cheer 14 95 46 hop, bebek 36 96 24 hop, buaya 62 90 32 bob, kera:cheer 88 95 46 hop',
      'Mereka semua suka Buaya.',
    ],
  ],
}

const HUJAN: RawBook = {
  id: 'hujan',
  row: 'first',
  lang: 'id',
  title: 'Hujan! Hujan!',
  colour: '#4a86c5',
  cast: {
    kodok: { called: 'Kodok', art: 'frog', voice: 'deep' },
    kucing: { called: 'Kucing', art: 'cat', voice: 'small', wears: 'dress-yellow' },
    ayam: { called: 'Ayam', art: 'hen', voice: 'twinkle' },
    bebek: { called: 'Bebek', art: 'duck', voice: 'small' },
  },
  called: { raincloud: 'Hujan', leaf: 'Daun', rainbow: 'Pelangi', house: 'Rumah', mud: 'Lumpur' },
  cover: ['garden', 'kodok:cheer 50 93 62, raincloud 24 34 24, raincloud 78 30 22'],
  pages: [
    ['garden', 'raincloud 22 38 28 bob, raincloud 78 34 26 bob, kodok:raise 50 93 60 hop', 'kodok: Hujan! Hujan!'],
    ['garden', 'raincloud 24 34 26 bob, kodok:cheer 54 93 64 hop', 'Kodok suka hujan.'],
    ['garden', 'raincloud 70 34 26 bob, bebek 50 93 40 hop', 'Bebek juga suka hujan.'],
    ['garden', 'raincloud 30 32 24 bob, ayam 56 93 40 run', 'Ayam tidak suka. Ayam lari!'],
    ['garden', 'raincloud 50 36 28 bob, kucing:cry 50 93 62 shake', 'Kucing tidak suka hujan.'],
    ['garden', 'raincloud 74 32 24 bob, kucing:gasp 42 93 62 shake', 'kucing: Mana rumah saya?'],
    ['garden', 'raincloud 50 28 22 bob, kodok:hold 34 93 58 bob, leaf 34 62 26 bob', 'Kodok punya daun.'],
    [
      'garden',
      'raincloud 52 26 20 bob, kodok:give 28 93 56 bob, leaf 50 58 24 bob, <kucing:shy 74 93 56',
      'kodok: Kucing, kamu mau daun ini?',
    ],
    ['garden', 'raincloud 24 30 22 bob, kucing:raise 50 93 60 spin, leaf 50 42 30', 'Lalu Kucing menari!'],
    ['meadow', 'rainbow 50 56 50 grow, kodok:cheer 28 94 46 hop, kucing:cheer 72 94 48 hop', 'Lalu ada pelangi!'],
    [
      'meadow',
      'rainbow 50 42 34, kodok:cheer 16 94 44 hop, bebek 38 95 26 hop, ayam 60 95 28 hop, kucing:cheer 84 94 46 hop',
      'Mereka semua suka pelangi.',
    ],
  ],
}

export const BAHASA_READERS = [TOPI, BOLA, MIMI, TIDUR, MULUT, HUJAN]
