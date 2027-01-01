import type { RawBook } from '../book'

/** A folk tale of Java, in Bahasa. Here the giant is only hungry, and gets cucumbers in the end. */
export const TIMUN: RawBook = {
  id: 'timunmas',
  lang: 'id',
  title: 'Timun Mas',
  colour: '#d99a1c',
  cast: {
    ibu: { called: 'Ibu', art: 'woman', voice: 'kind', wears: 'dress-purple' },
    timun: { called: 'Timun Mas', art: 'girl', voice: 'girl', wears: 'dress-yellow' },
    raksasa: { called: 'Raksasa', art: 'troll', voice: 'deep' },
  },
  called: {
    goldcucumber: 'Mentimun emas',
    goldopen: 'Mentimun emas',
    baby: 'Bayi',
    cucumbers: 'Mentimun',
    cucumber: 'Mentimun',
    bamboo: 'Bambu',
    pouch: 'Kantong',
    gluemud: 'Lumpur',
    butterfly: 'Kupu-kupu',
  },
  cover: ['garden', 'goldcucumber 64 92 40, timun:cheer 28 92 52'],
  pages: [
    [
      'kampung',
      'ibu:droop 50 92 50',
      'Dahulu ada seorang ibu yang tinggal sendiri.',
      'ibu: Aku ingin sekali punya anak.',
    ],
    [
      'garden',
      'ibu:gasp 22 92 48, goldcucumber 64 92 44 bob',
      'Suatu hari, di kebunnya tumbuh mentimun emas.',
      'ibu: Wah, besar sekali!',
    ],
    [
      'garden',
      'ibu:cheer 20 92 48 hop, baby 62 66 30 bob, goldopen 62 92 44',
      'Di dalamnya ada seorang bayi perempuan!',
      'Ibu memberinya nama Timun Mas.',
    ],
    [
      'kampung',
      'timun:cheer 40 92 44 hop, ibu:wave 72 92 50, butterfly 16 44 10 float',
      'Timun Mas tumbuh besar.',
      'Ia baik hati, dan ia sangat berani.',
    ],
    [
      'wood',
      'raksasa 50 92 64 shake',
      'Di hutan ada raksasa yang selalu lapar.',
      'raksasa: Aku lapar! Aku mau makan Timun Mas!',
    ],
    [
      'kampung',
      'ibu:give 28 92 50, pouch 46 62 13, pouch 55 64 13, pouch 64 62 13, timun:stand 80 92 44',
      'ibu: Ini tiga kantong ajaib untukmu.',
      'ibu: Lari, Nak! Lemparkan satu demi satu.',
    ],
    [
      'field',
      'raksasa:glad 22 92 52, cucumbers 44 96 22, cucumbers 62 96 20, timun:run 84 92 40 run',
      'Kantong pertama! Tumbuhlah kebun mentimun.',
      'raksasa: Nyam, nyam! Enak sekali!',
    ],
    [
      'wood',
      'raksasa 24 92 54 shake, bamboo 54 96 82, timun:run 86 92 40 run',
      'Kantong kedua! Tumbuhlah hutan bambu.',
      'raksasa: Aduh! Aku tidak bisa lewat!',
    ],
    [
      'field',
      'raksasa:sad 36 94 52 shake, gluemud 36 98 24, timun:point 80 92 42',
      'Kantong ketiga! Jadilah lumpur yang lengket.',
      'raksasa: Tolong! Aku tidak bisa bergerak!',
    ],
    [
      'field',
      'raksasa:sad 32 94 52, gluemud 32 98 24, timun:hips 76 92 44',
      'timun: Aku mau menolongmu. Tetapi kamu harus berjanji!',
      'raksasa: Aku berjanji. Aku tidak akan makan anak-anak lagi.',
    ],
    [
      'garden',
      'raksasa:glad 34 92 56 bob, cucumbers 66 96 24, timun:cheer 84 92 42 hop',
      'Sejak itu, raksasa makan mentimun setiap hari.',
      'raksasa: Mentimun memang paling enak!',
    ],
    [
      'kampung',
      'ibu:hug 42 92 50, timun:hug 62 92 44, butterfly 84 42 10 float',
      'Timun Mas pulang, dan Ibu memeluknya.',
      'ibu: Anakku yang berani!',
    ],
  ],
}
