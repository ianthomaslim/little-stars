import type { RawBook } from '../book'

/** After a folk tale from Java and Riau. In this one there are frogs in the big pumpkin, and the sisters make it up. */
export const BAWANG: RawBook = {
  id: 'bawang',
  lang: 'id',
  title: 'Bawang Putih dan Bawang Merah',
  colour: '#d98a2b',
  cast: {
    putih: { called: 'Bawang Putih', art: 'girl', voice: 'girl', wears: 'dress-white' },
    merah: { called: 'Bawang Merah', art: 'girl', voice: 'cheeky', wears: 'dress-red' },
    nenek: { called: 'Nenek', art: 'grandma', voice: 'old', wears: 'dress-purple' },
  },
  called: {
    selendang: 'Selendang',
    selendanghanyut: 'Selendang',
    gubuk: 'Gubuk',
    broom: 'Sapu',
    bucket: 'Ember',
    labu: 'Labu',
    labuemas: 'Emas',
    labukatak: 'Katak',
    frog: 'Katak',
    sparkles: 'Berkilau',
    heart: 'Sayang',
  },
  cover: ['wood', 'putih:cheer 24 94 52, labu 50 94 22, labu 76 95 44'],
  pages: [
    [
      'kampung',
      'broom 43 92 30, putih:stand 32 94 52, merah:doze 74 95 48',
      'Bawang Putih dan Bawang Merah dua bersaudara.',
      'Bawang Putih rajin. Bawang Merah suka bermalas-malasan.',
    ],
    [
      'river',
      'bucket 12 97 20, putih:gasp 30 97 52, selendanghanyut 72 82 20 float',
      'Suatu hari, Bawang Putih mencuci baju di sungai.',
      'putih: Aduh! Selendangnya hanyut!',
    ],
    [
      'kampung',
      'putih:droop 30 94 52, <merah:hips 68 94 54 shake',
      'merah: Itu selendang kesayanganku! Cari sampai dapat!',
      'putih: Maaf, ya. Aku cari sekarang.',
    ],
    [
      'river',
      'putih:walk 36 97 48 walk',
      'Ia berjalan jauh sekali di tepi sungai.',
      'putih: Selendang merah, kamu di mana?',
    ],
    [
      'wood',
      'gubuk 74 88 62, <nenek:hold 62 94 52, selendang 62 78 13, putih:hold 24 94 50',
      'Di tepi hutan ada sebuah gubuk kecil.',
      'nenek: Nenek menemukan selendang ini. Maukah kamu membantu Nenek dulu?',
    ],
    [
      'wood',
      'gubuk 72 88 62, broom 41 88 32 sway, putih:give 26 94 50, <nenek:cheer 86 95 48',
      'Bawang Putih menyapu, memasak, dan bercerita.',
      'putih: Sudah bersih, Nek!',
    ],
    [
      'wood',
      'putih:point 18 94 50, labu 40 95 16, labu 60 95 36, <nenek:stand 84 94 54',
      'nenek: Terima kasih, Nak. Pilihlah satu labu. Yang besar atau yang kecil?',
      'putih: Yang kecil saja, Nek.',
    ],
    [
      'kampung',
      'labuemas 60 95 36, putih:gasp 26 94 52, sparkles 80 50 16 twinkle',
      'Di rumah, labu itu dibelah.',
      'putih: Wah! Isinya emas dan permata!',
    ],
    [
      'river',
      'merah:cheer 26 97 52 hop, selendanghanyut 70 80 20 float',
      'merah: Aku juga mau!',
      'Bawang Merah melemparkan selendangnya ke sungai. Lalu ia pergi ke gubuk itu.',
    ],
    [
      'wood',
      'gubuk 84 88 58, <nenek:hold 80 94 50, labu 54 96 36, merah:hips 22 94 52',
      'nenek: Maukah kamu membantu Nenek dulu?',
      'merah: Capek, ah! Aku mau labu yang besar!',
    ],
    [
      'kampung',
      'labukatak 58 96 50, merah:gasp 16 94 50 shake, frog 88 80 14 hop, frog 90 98 15 hop',
      'Di rumah, labu besar itu dibelah. Kwok! Kwok! Kwok!',
      'merah: Aaa! Isinya katak semua!',
    ],
    [
      'kampung',
      'putih:give 30 94 52, <merah:shy 62 94 52, frog 61 47 12 bob, frog 86 96 14 hop',
      'Bawang Merah malu sekali.',
      'merah: Maafkan aku, ya.',
      'putih: Tentu saja. Ayo, kita tangkap kataknya!',
    ],
    [
      'wood',
      'gubuk 50 84 60, broom 31 92 30 sway, putih:give 18 95 48, broom 69 92 30 sway, <merah:give 82 95 48, nenek:cheer 50 96 46 bob',
      'Sejak hari itu, mereka bekerja berdua.',
      'Dan gubuk Nenek selalu bersih!',
    ],
  ],
}
