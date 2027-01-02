import type { RawBook } from '../book'

/** A folk tale of Indonesia, in Bahasa. Here the clever little one shares in the end. */
export const KANCIL: RawBook = {
  id: 'kancil',
  lang: 'id',
  title: 'Kancil dan Buaya',
  colour: '#2f9a78',
  cast: {
    kancil: { called: 'Kancil', art: 'kancil', voice: 'small' },
    buaya: { called: 'Buaya', art: 'croc', voice: 'deep' },
  },
  called: { butterfly: 'Kupu-kupu', cucumber: 'Mentimun', crown: 'Mahkota' },
  cover: ['river', 'buaya 34 88 20, buaya 78 82 15, kancil:lompat 50 62 48'],
  pages: [
    [
      'wood',
      'kancil 50 92 54 bob, butterfly 80 50 10 float',
      'Ini Kancil.',
      'Badannya kecil, tetapi ia sangat pintar.',
    ],
    [
      'river',
      'kancil 24 96 42 bob, cucumber 66 60 11, cucumber 77 62 11, cucumber 88 60 11',
      'Kancil lapar. Di seberang sungai ada banyak mentimun.',
      'kancil: Wah, mentimun! Aku mau ke sana.',
    ],
    [
      'river',
      'buaya 54 76 15 bob, <buaya 76 86 21 bob, kancil 16 98 38 shake',
      'Tetapi di sungai itu ada banyak buaya.',
      'buaya: Halo, Kancil! Kami lapar!',
    ],
    [
      'river',
      'kancil 24 97 42 bob, <buaya 72 84 24 bob, crown 84 24 16 float',
      'Kancil punya ide.',
      'kancil: Buaya, Raja mau memberi kalian makanan!',
    ],
    [
      'river',
      'kancil 20 97 40, <buaya 64 74 15 hop, <buaya 74 86 20 hop',
      'buaya: Makanan? Untuk kami semua?',
      'kancil: Ya! Tapi aku harus menghitung kalian dulu.',
    ],
    [
      'river',
      'buaya 17 82 14 bob, buaya 50 82 14 bob, buaya 83 82 14 bob, kancil 13 98 28 bob',
      'Buaya-buaya berbaris di sungai.',
      'Mereka senang sekali.',
    ],
    [
      'river',
      'buaya 17 84 17 bob, buaya 50 84 17 bob, buaya 83 84 17 bob, kancil:lompat 50 69 36 hop',
      'Hop! Kancil melompat ke punggung buaya.',
      'kancil: Satu! Dua! Tiga!',
    ],
    [
      'river',
      'buaya 15 86 16 bob, buaya 39 81 15 bob, buaya 62 76 13 bob, buaya 83 71 11 bob, kancil:lompat 62 64 30 hop',
      'Hop, hop, hop, hop!',
      'kancil: Empat! Lima! Enam! Tujuh!',
    ],
    [
      'river',
      'kancil 30 64 32 hop, cucumber 12 60 10, cucumber 48 61 10, <buaya 64 84 20 bob',
      'Kancil sampai di seberang.',
      'kancil: Terima kasih, Buaya! Kalian jembatan yang bagus.',
    ],
    [
      'river',
      '<kancil 24 63 30 bob, cucumber 44 61 10, buaya:sad 58 85 24 bob',
      'buaya: Mana makanan kami?',
      'Buaya-buaya sedih. Perut mereka masih kosong.',
    ],
    [
      'garden',
      'kancil:makan 40 90 54 bob, cucumber 78 92 16, cucumber 88 94 16, cucumber 70 96 16',
      'Kancil makan mentimun. Krauk, krauk, krauk!',
      'Mentimunnya banyak sekali.',
    ],
    [
      'river',
      'kancil 22 63 30 hop, cucumber 46 56 12 fall, cucumber 62 46 12 fall, cucumber 78 56 12 fall, buaya 34 82 16 hop, <buaya 70 86 22 hop',
      'kancil: Ini untuk kalian. Ayo, kita makan bersama!',
      'buaya: Wah, enak! Terima kasih, Kancil!',
    ],
  ],
}
