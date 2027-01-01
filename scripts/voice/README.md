# The recorded voice

There are three kinds of recordings. **What Twinkle says**, every English sentence of the games, is in `src/assets/speech/`: some four hundred kilobytes to a file, all of them made and packed by a workflow (see [Twinkle's sentences](#twinkles-sentences)). **Letter sounds and words** are single files in `src/assets/voice/`, which can be replaced one by one. **The picture books** are in `src/assets/books/` (see [The picture books](#the-picture-books)).

## Letter sounds and words

A device's own voice says "ess" when it is given an `s`, and a child who is learning to read needs to hear "sss". So the letter sounds are recordings, and so are the words and phrases said together with them.

| File           | What it is                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `s-<sound>`    | A single sound: `s-m.mp3` is "mmm", `s-sh.mp3` is "sh". The names are the `sound`s in `src/data/sounds.ts`.               |
| `c-<sound>`    | The same sound shorter, for a row of them run together ("d, o, g"): only for those that would otherwise be too long       |
| `w-<word>`     | The name of a picture, `w-moon.mp3`, or of a little monster in Word Wizard, `w-bim.mp3`                                   |
| `p-<phrase>`   | Something Twinkle says: see `PHRASES` in `src/data/sounds.ts`                                                             |
| `z-<word>`     | A word of Mandarin, named by how it is said, with the number of each tone: `z-mao1.mp3` is 猫. See `src/data/chinese.ts`  |
| `k-<syllable>` | A syllable of Bahasa Indonesia: `k-ba.mp3`. The weak e of "sepeda" is written `e0`: `k-se0.mp3`. See `src/data/bahasa.ts` |
| `i-<word>`     | A word of Bahasa Indonesia: `i-bola.mp3`                                                                                  |
| `d-<phrase>`   | Something said in Bahasa Indonesia: see `ID_PHRASES` in `src/data/bahasa.ts`                                              |

### How they were made

With [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model (Apache 2.0). Neither the model nor anything from it is part of the app; only the recordings are. All of them are in the same voice as [Twinkle's sentences](#twinkles-sentences) or a mix close to it, so that a sound, a word and a sentence can follow each other.

The voice is not given letters but speech sounds, written in its own signs (`english/signs.mjs`). That matters: it was trained with one sign for the "i" of _fire_ and one for the "ch" of _chair_, and given two signs instead it says two sounds one after the other. `english/models/words.json`, fetched by `models.mjs`, is the dictionary it was trained with.

- **Words and phrases** were read several times, in three mixes of the voice and at two speeds. A recogniser of speech sounds compared each with the sounds it should have, and the nearest was kept. For another word: `node words.mjs duck` in `english/` (after `npm ci` and `node models.mjs`).
- **Sounds that can be held** (m, l, n, v, z, ee ...) were read by themselves, held on, and the quiet hum of an m or an l was brought up to the loudness of the rest.
- **Hissing sounds** (s, sh, f, th, h) are only the hiss, with nothing before or after it: the steady part of one, made longer.
- **Sounds that cannot be held** (b, d, g, j, p, t, k ...) were read with the shortest vowel after them and cut off as soon as it has begun. A "b" with nothing after it is not a sound anybody can hear.

All are as loud as the words on a small loudspeaker, which plays hardly anything below about 450 Hz: a tablet's leaves out most of the hum that tells a "b" or an "l" on a good one.

The Mandarin words were made with [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) (Apache 2.0), voice `zf_003`, each spoken in a short sentence and cut out of it. A speech recogniser wrote down what it heard in every one, and the rise and fall of each single syllable was compared with its tone. No teacher has listened to them.

The recordings in Bahasa Indonesia were made with [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone (OpenRAIL-M; its makers claim no rights in what it says), voice `F5`. Each was spoken several times, and two speech recognisers chose the clearest: every syllable had to be taken for itself and not for any of the other 157. Those that would not come out by themselves, such as the "se" of "sepeda" and the "nyi" of "bunyi", were cut out of a whole word. These are voices made by a computer, and nobody who speaks the language for a living has listened to them.

Both of these voices are duller than the English one, and a tablet's small loudspeaker swallowed half of them. So the clear middle of their sound (about 600 to 4,000 Hz) is lifted by 7 to 9 dB, and each is as loud as an English word on such a loudspeaker.

### Using your own voice

Any recording can be replaced by one of your own. Record the sound, short and clean ("t", not "tuh"), then turn it into a small file under the same name:

```sh
ffmpeg -i my-t.m4a -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-20" -ac 1 -ar 24000 -b:a 48k src/assets/voice/s-t.mp3
```

Sounds are played one straight after another ("c, a, t, cat"), so there should be no silence at either end. To record them all in one voice, do every `s-` file; the grown-ups' area has the whole list, to listen through. The Mandarin and Indonesian words are listed there too; `三只` and `红色的` (`z-san1zhi1`, `z-hong2se4de5`) are the first halves of a phrase and go straight on into the next word.

`npm test` checks that every sound, word and phrase the games can play has its recording, and that there is none left over.

## Twinkle's sentences

The games make up their questions, so there are far more sentences than could be recorded: a hundred thousand turn up in nine hundred rounds of every game. Most are made of the same parts. "The cookie costs 8." and "The cake costs 8." share an ending, and "The cookie costs 5." shares a beginning with the first. So the recordings are pieces, cut out of whole sentences between two words, and `src/lib/pieces.ts` puts a sentence together from as few of them as it can. Nineteen out of twenty that a child hears are whole; the rest have a join, mostly at a number or a name. A piece is known by its words and by how it ends, because a word sounds different in the middle of a sentence and at the end of one. What is said most is recorded whole.

The voice is [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), a mix of its voices `af_heart` and `bf_emma`, slowed a little for a young child. The scripts are in `english/`:

1. `models.mjs` fetches the voice (about 330 MB), once.
2. `plan.mjs` collects what the games say (`src/said/`), and chooses which sentences to read out whole and which pieces to cut from them.
3. `read.mjs` reads them out, and notes when each word begins and ends.
4. `pack.mjs` cuts the pieces, compresses them (Opus, 20 kbit/s; needs `ffmpeg`) and writes the files to `src/assets/speech/`, with `contents.json` as the list.

### After changing or adding a sentence

`npm test` fails with a list of what cannot be said yet. Only what is new gets read, into new files beside the ones that are there:

```sh
cd scripts/voice/english
npm ci
node models.mjs
node plan.mjs plan.json
rm -rf read && node read.mjs plan.json
node pack.mjs plan.json
```

A few dozen new sentences take a minute or two. A sentence with a number or a name in it is made of pieces, so when the plan is far longer than that, give it a limit: `node plan.mjs plan.json 5` reads about five thousand letters. To read **everything** again, for another voice or after many changes, start the workflow: Actions › Voice › Run workflow, with "Read everything again" ticked. Twenty machines share the work, for about three quarters of an hour. "Letters" is how much is read: with 600 thousand nineteen sentences out of twenty are heard whole, with half of that far fewer, and the more of them, the larger the app. Its result is the artifact `speech`, whose files go in `src/assets/speech/`.

A new sentence that is not made in `src/said/` is not known to the scripts: the device's own voice would say it. Add it there.

The child's name is recorded too, from `PLAYER_NAME` in `src/lib/store.ts`; the list writes `{name}` in its place. For another child, change the name there and read everything again.

## The picture books

In a book (`src/books/`) every line is one recording, in the voice of whoever says it: nothing is put together from pieces. Every word is there by itself as well, for a child who taps it; cut out of a line it would sound chopped. In `english/`:

```sh
node books.mjs read      # reads the lines and the words that have not been read yet (`read 0 2` and `read 1 2` share the work)
node books.mjs pack      # writes a file for each book, one with the words, and notes.json: when each word begins
```

Besides Twinkle seven voices take part, each mixed by `models.mjs` from two or three of those that come with Kokoro-82M. A small animal is made by speaking slowly and playing it faster, a big one the other way round. A line that has been changed has to be read again; `npm test` says which.

Kancil speaks Bahasa Indonesia and the big radish Mandarin, read by the two models that said the words in those languages: voices `F5`, `F2` and `M1` of Supertonic 3, and `zf_001`, `zf_003` and `zm_010` of Kokoro-82M-v1.1-zh. `books.mjs` cannot read these. Their lines and words were read by those two models, the clearest of several tries was kept (a speech recogniser wrote down what it heard), and their sound was lifted in the same way. They are laid in `read-books/` under the names `books.mjs` gives them, and `pack` takes them from there; it says which are missing.
