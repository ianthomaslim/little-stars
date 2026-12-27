# Little Stars

Learning games for a four-year-old getting ready for primary school. Eight short games cover letters, numbers, shapes and colours, patterns, comparing, sorting, memory and early writing.

It is a web app that installs to the home screen of an Android phone or tablet (and iPad or iPhone) straight from a link. No app store, no developer account, no adverts, no sign-in. Once installed it works without the internet, and nothing a child does ever leaves the device.

<p>
  <img src="docs/home.png" width="180" alt="Home screen with eight game tiles" />
  <img src="docs/numbers.png" width="180" alt="Counting question" />
  <img src="docs/tracing.png" width="180" alt="Tracing a letter" />
  <img src="docs/reward.png" width="180" alt="Stars and a new sticker at the end of a round" />
</p>

## The games

| Game             | What a child does                                                                    | What it builds                                            |
| ---------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| Letters          | Match letters, find a letter by name, pair capitals with small letters, first sounds | Knowing the alphabet, and hearing how words begin         |
| Numbers          | Count things, find a number by name, count to 20, what comes next, adding to 10      | Careful counting, reading numbers, early sums             |
| Shapes & Colours | Find a colour, a shape, then both at once ("the blue triangle")                      | Naming colours and shapes, holding two ideas together     |
| Patterns         | Choose what comes next in a row                                                      | Spotting what repeats: the start of mathematical thinking |
| More or Less     | Bigger and smaller, more and fewer, most and fewest                                  | Comparing sizes and amounts                               |
| Odd One Out      | Find the one that does not belong                                                    | Sorting and grouping                                      |
| Memory           | Turn over cards to find pairs, later matching a number to its dots or A to a         | Working memory and concentration                          |
| Trace & Write    | Follow lines, numbers, letters and their own name with a finger                      | Pencil control and letter formation                       |

## How it is designed for a four-year-old

- **Nothing needs reading.** Every question is spoken aloud by a friendly star called Twinkle, and can be heard again with a tap.
- **Nobody loses.** A wrong answer gets a short explanation ("That one is yellow") and another go. After two misses the right answer glows.
- **Short rounds.** Six questions, about two minutes. Every round ends with stars and a new sticker for the sticker book.
- **It keeps pace.** Each game moves up a level after a round that goes well, and eases back after a hard one. Letters and numbers that were tricky come back more often.
- **Big targets.** Everything is sized for small fingers on a phone or a tablet, upright or sideways.
- **For grown-ups**, behind a times-table question: the child's name, voice and accent, sound effects, an optional "time for a break" timer, each game's level and progress, what is worth practising together, and a reset.

Letter and number shapes use Andika, a typeface designed for early readers, so `a` and `g` look the way children are taught to write them.

## Put it on a phone or tablet

The app has to be opened from a web address once. After that it lives on the device.

1. Host it (see [Publishing](#publishing) below) and open the address in Chrome on the device.
2. Open the Chrome menu and choose **Add to Home screen** (or **Install app**).
   On iPad or iPhone, use Safari: **Share**, then **Add to Home Screen**.
3. Open it from the new icon. It runs full screen and works offline.

Tip: on Android, switch on **App pinning** (Settings > Security) and pin Little Stars so a child cannot wander into other apps. On iPad or iPhone, use **Guided Access**.

## Run it on a computer

Needs [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install
npm run dev        # start it at http://localhost:5173
```

Other commands:

```sh
npm test           # check the question generators and the tracing shapes
npm run lint       # look for mistakes in the code
npm run build      # make the installable app in dist/
npm run preview    # serve dist/ to try the built app
npm run build:single   # make one self-contained file: dist-single/index.html
npm run format     # tidy the code layout
```

`dist-single/index.html` is the whole app in a single file. It opens straight from a folder or a message, which is handy for a quick look, but it cannot be installed or update itself.

## Publishing

The built app is a folder of plain files (`dist/`), so any static web host will do.

**GitHub Pages** (set up in this repository): every push to `main` runs the checks, builds the app and publishes it.

1. In the repository on GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**. This is needed once.
2. Push to `main`, or run the **Deploy** workflow by hand from the **Actions** tab.
3. The app appears at `https://<your-username>.github.io/<repository-name>/`.

On a free GitHub account, Pages needs the repository to be public. To keep the code private, connect the repository to Cloudflare Pages, Netlify or Vercel instead: build command `npm run build`, output folder `dist`.

Installed copies update themselves: the next time the app is opened with a connection, it fetches the new version in the background.

## How the code is laid out

```
src/
  data/         what the games draw on: letters, shapes, colours, pictures, levels
  games/        question makers for each game (plain functions, tested)
  tracing/      the strokes for every line, number and letter, and finger-following
  screens/      one file per screen
  components/   shared pieces: pictures, the mascot, the reward card, the grown-ups' gate
  lib/          saved progress, speech, sound effects, navigation
  styles/       one stylesheet
  assets/       pictures and fonts
scripts/        fetch the pictures, draw the app icon
```

To change what a level asks, look in `src/games/` and the level descriptions in `src/data/games.ts`. To add a picture, add it to `scripts/emoji-sources.json` and `src/data/emoji.ts`, then run `npm run emoji`.

## Good to know

- **The voice is the device's own.** Questions are read by the text-to-speech voice built into the phone or tablet, so how it sounds depends on the device. Choose the accent in the grown-ups' area. If a device has no voice, listening questions show the answer to match instead.
- **Letter names, not phonics sounds.** Built-in voices cannot say single letter sounds reliably, so the app teaches letter names and first sounds through whole words ("B is for ball"). It complements phonics at school and does not replace it.
- **English only** for now, with British spellings and words by default.
- **Progress stays on the device.** It is not backed up or shared between devices, and clearing the browser's data for the site clears it.

## Credits

- Pictures: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft, MIT licence.
- Fonts: [Andika](https://software.sil.org/andika/) by SIL International and [Fredoka](https://fonts.google.com/specimen/Fredoka) by the Fredoka Project Authors, both under the SIL Open Font License 1.1.

The licence texts are in [`public/licenses/`](public/licenses) and ship with the app.
