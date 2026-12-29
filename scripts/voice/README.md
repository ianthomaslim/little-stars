# The recorded voice

There are two kinds of recordings. **What Twinkle says**, every English sentence of the games, is in `src/assets/speech/`: a few hundred kilobytes to a file, all of them made and packed by a workflow (see [Twinkle's sentences](#twinkles-sentences)). **Letter sounds and words** are single files in `src/assets/voice/`, which can be replaced one by one.

## Letter sounds and words

A device's own voice says "ess" when it is given an `s`, and a child who is learning to read needs to hear "sss". So the letter sounds are recordings, and so are the words and phrases said together with them.

| File           | What it is                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `s-<sound>`    | A single sound: `s-m.mp3` is "mmm", `s-sh.mp3` is "sh". The names are the `sound`s in `src/data/sounds.ts`.               |
| `w-<word>`     | The name of a picture: `w-moon.mp3`                                                                                       |
| `p-<phrase>`   | Something Twinkle says: see `PHRASES` in `src/data/sounds.ts`                                                             |
| `z-<word>`     | A word of Mandarin, named by how it is said, with the number of each tone: `z-mao1.mp3` is 猫. See `src/data/chinese.ts`  |
| `k-<syllable>` | A syllable of Bahasa Indonesia: `k-ba.mp3`. The weak e of "sepeda" is written `e0`: `k-se0.mp3`. See `src/data/bahasa.ts` |
| `i-<word>`     | A word of Bahasa Indonesia: `i-bola.mp3`                                                                                  |
| `d-<phrase>`   | Something said in Bahasa Indonesia: see `ID_PHRASES` in `src/data/bahasa.ts`                                              |

### How they were made

With [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model (Apache 2.0). Neither the model nor anything from it is part of the app; only the recordings are. The letter sounds and phrases are its British voice `bf_emma`; the words are in the same voice as [Twinkle's sentences](#twinkles-sentences).

- **Words** were each read out several times at the end of a short sentence, and a speech recogniser chose the clearest. For another one: `node words.mjs duck` in `english/` (after `npm ci` and `node models.mjs`). Only `w-chick`, `w-door`, `w-chair` and `w-banana` are still in the voice of the letter sounds, because they were clearer.
- **Phrases** were spoken in the middle of a sentence and cut out of it.
- **Sounds that can be held** (s, m, f, sh, ee ...) were cut from a word with that sound made longer, and evened out, so there is no vowel after them.
- **Sounds that cannot** (p, t, k, b, d, g ...) were cut from the front of a word, before its vowel gets going.

The Mandarin words were made with [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) (Apache 2.0), voice `zf_003`, each spoken in a short sentence and cut out of it. A speech recogniser wrote down what it heard in every one, and the rise and fall of each single syllable was compared with its tone. No teacher has listened to them.

The recordings in Bahasa Indonesia were made with [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone (OpenRAIL-M; its makers claim no rights in what it says), voice `F5`. Each was spoken several times, and two speech recognisers chose the clearest: every syllable had to be taken for itself and not for any of the other 157. Those that would not come out by themselves, such as the "se" of "sepeda" and the "nyi" of "bunyi", were cut out of a whole word. These are voices made by a computer, and nobody who speaks the language for a living has listened to them.

### Using your own voice

Any recording can be replaced by one of your own. Record the sound, short and clean ("t", not "tuh"), then turn it into a small file under the same name:

```sh
ffmpeg -i my-t.m4a -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-20" -ac 1 -ar 24000 -b:a 48k src/assets/voice/s-t.mp3
```

Sounds are played one straight after another ("c, a, t, cat"), so there should be no silence at either end. To record them all in one voice, do every `s-` file; the grown-ups' area has the whole list, to listen through. The Mandarin and Indonesian words are listed there too; `三只` and `红色的` (`z-san1zhi1`, `z-hong2se4de5`) are the first halves of a phrase and go straight on into the next word.

`npm test` checks that every sound, word and phrase the games can play has its recording, and that there is none left over.

## Twinkle's sentences

The games make up their questions, so there are far more sentences than could be recorded: a hundred thousand turn up in nine hundred rounds of every game. Most are made of the same parts. "The cookie costs 8." and "The cake costs 8." share an ending, and "The cookie costs 5." shares a beginning with the first. So the recordings are pieces, cut out of whole sentences between two words, and `src/lib/pieces.ts` puts a sentence together from as few of them as it can. A piece is known by its words and by how it ends, because a word sounds different in the middle of a sentence and at the end of one. What is said most is recorded whole.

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

A few dozen new sentences take a minute or two. A sentence with a number or a name in it is made of pieces, so when the plan is far longer than that, give it a limit: `node plan.mjs plan.json 5` reads about five thousand letters. To read **everything** again, for another voice or after many changes, start the workflow: Actions › Voice › Run workflow, with "Read everything again" ticked. Twelve machines share the work, for about half an hour. Its result is the artifact `speech`, whose files go in `src/assets/speech/`.

A new sentence that is not made in `src/said/` is not known to the scripts: the device's own voice would say it. Add it there.

The child's name is recorded too, from `PLAYER_NAME` in `src/lib/store.ts`; the list writes `{name}` in its place. For another child, change the name there and read everything again.
