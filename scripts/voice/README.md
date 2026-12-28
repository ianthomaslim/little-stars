# The recorded voice

A device's own voice says "ess" when it is given an `s`, and a child who is learning to read needs to hear "sss". So the letter sounds are recordings, in `src/assets/voice/`, and so are the words and phrases said together with them. Everything else in the app is said by the device.

| File           | What it is                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `s-<sound>`    | A single sound: `s-m.mp3` is "mmm", `s-sh.mp3` is "sh". The names are the `sound`s in `src/data/sounds.ts`.               |
| `w-<word>`     | The name of a picture: `w-moon.mp3`                                                                                       |
| `p-<phrase>`   | Something Twinkle says: see `PHRASES` in `src/data/sounds.ts`                                                             |
| `z-<word>`     | A word of Mandarin, named by how it is said, with the number of each tone: `z-mao1.mp3` is 猫. See `src/data/chinese.ts`  |
| `k-<syllable>` | A syllable of Bahasa Indonesia: `k-ba.mp3`. The weak e of "sepeda" is written `e0`: `k-se0.mp3`. See `src/data/bahasa.ts` |
| `i-<word>`     | A word of Bahasa Indonesia: `i-bola.mp3`                                                                                  |
| `d-<phrase>`   | Something said in Bahasa Indonesia: see `ID_PHRASES` in `src/data/bahasa.ts`                                              |

## How they were made

With [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model (Apache 2.0), British voice `bf_emma`. Neither the model nor anything from it is part of the app; only the recordings are.

- **Words and phrases** were spoken in the middle of a sentence and cut out of it.
- **Sounds that can be held** (s, m, f, sh, ee ...) were cut from a word with that sound made longer, and evened out, so there is no vowel after them.
- **Sounds that cannot** (p, t, k, b, d, g ...) were cut from the front of a word, before its vowel gets going.

The Mandarin words were made with [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) (Apache 2.0), voice `zf_003`, each spoken in a short sentence and cut out of it. A speech recogniser wrote down what it heard in every one, and the rise and fall of each single syllable was compared with its tone. No teacher has listened to them.

The recordings in Bahasa Indonesia were made with [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone (OpenRAIL-M; its makers claim no rights in what it says), voice `F5`. Each was spoken several times, and two speech recognisers chose the clearest: every syllable had to be taken for itself and not for any of the other 157. Those that would not come out by themselves, such as the "se" of "sepeda" and the "nyi" of "bunyi", were cut out of a whole word. These are voices made by a computer, and nobody who speaks the language for a living has listened to them.

## Using your own voice

Any recording can be replaced by one of your own. Record the sound, short and clean ("t", not "tuh"), then turn it into a small file under the same name:

```sh
ffmpeg -i my-t.m4a -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-20" -ac 1 -ar 24000 -b:a 48k src/assets/voice/s-t.mp3
```

Sounds are played one straight after another ("c, a, t, cat"), so there should be no silence at either end. To record them all in one voice, do every `s-` file; the grown-ups' area has the whole list, to listen through. The Mandarin and Indonesian words are listed there too; `三只` and `红色的` (`z-san1zhi1`, `z-hong2se4de5`) are the first halves of a phrase and go straight on into the next word.

`npm test` checks that every sound, word and phrase the games can play has its recording, and that there is none left over.
