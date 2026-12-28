# The recorded voice

A device's own voice says "ess" when it is given an `s`, and a child who is learning to read needs to hear "sss". So the letter sounds are recordings, in `src/assets/voice/`, and so are the words and phrases said together with them. Everything else in the app is said by the device.

| File         | What it is                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| `s-<sound>`  | A single sound: `s-m.mp3` is "mmm", `s-sh.mp3` is "sh". The names are the `sound`s in `src/data/sounds.ts`. |
| `w-<word>`   | The name of a picture: `w-moon.mp3`                                                                         |
| `p-<phrase>` | Something Twinkle says: see `PHRASES` in `src/data/sounds.ts`                                               |

## How they were made

With [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model (Apache 2.0), British voice `bf_emma`. Neither the model nor anything from it is part of the app; only the recordings are.

- **Words and phrases** were spoken in the middle of a sentence and cut out of it.
- **Sounds that can be held** (s, m, f, sh, ee ...) were cut from a word with that sound made longer, and evened out, so there is no vowel after them.
- **Sounds that cannot** (p, t, k, b, d, g ...) were cut from the front of a word, before its vowel gets going.

## Using your own voice

Any recording can be replaced by one of your own. Record the sound, short and clean ("t", not "tuh"), then turn it into a small file under the same name:

```sh
ffmpeg -i my-t.m4a -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-20" -ac 1 -ar 24000 -b:a 48k src/assets/voice/s-t.mp3
```

Sounds are played one straight after another ("c, a, t, cat"), so there should be no silence at either end. To record them all in one voice, do every `s-` file; the grown-ups' area has the whole list, to listen through.

`npm test` checks that every sound, word and phrase the games can play has its recording, and that there is none left over.
