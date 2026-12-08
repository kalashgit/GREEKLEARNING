# GREEKLEARNING — Greek BJJ Reps

Practice Greek Brazilian Jiu-Jitsu mat phrases with real photos, word-by-word breakdowns, and voice.
Vite + React + TypeScript + Tailwind. Deploys to Vercel with zero config.

## Tabs

**Phrases** (19 photo drills)

| Mode | You see | You do |
|---|---|---|
| **Cards** | Photo + Greek sentence | Reveal the word breakdown; free browsing, unscored |
| **Translate** | Photo + Greek sentence | Type the English. Graded Right / Close / Missed; his vs my is checked |
| **Pick picture** | Greek sentence | Choose the matching photo out of 3 |
| **Say it** | Photo only | Type or speak the Greek; checked word by word |

**Vocab** (14 nouns + 11 verbs, circled on the photo)

| Mode | You do |
|---|---|
| **Cards** | See the picture, recall the Greek, flip |
| **Picture → Greek** | Pick the Greek word for the circled part or movement |
| **Greek → English** | Pick the English meaning, then see the photo |

**Progress**: streak, mastered count, accuracy, per-set bars, phrase skills by tag, recent sessions, weak spots, reset.

Every quiz is a session (5/10/20 cards; Smart, Weak spots or Random). At the end you get an accuracy score, change vs your last sessions, and the cards to repeat.

### How progress works

Leitner boxes 0 to 5 with intervals 0, 1h, 12h, 2d, 5d, 14d. Right moves a due card up, Close counts half, a miss drops it. Box 3+ is Mastered. Smart sessions mix due, learning and new cards; only 10 cards are in learning at once, so new ones unlock as you master others. Progress is saved in the browser (localStorage), per device.

Keys: `Space` breakdown · `←` `→` cards · `1–3` answer in Pick picture.
Tap any photo to open it full screen; tap again to zoom.

## Project structure

```
GREEKLEARNING/
├── docs/
│   ├── BLUEPRINT.md        Original brief + build phase status
│   └── CONTENT-GUIDE.md    How to add drills, words and photos
├── public/
│   ├── favicon.svg
│   └── photos/             One photo per drill: <drill-id>.jpg
├── src/
│   ├── main.tsx            Entry point
│   ├── App.tsx             Layout, modes, filters, keyboard, scoring
│   ├── index.css           Tailwind + global styles
│   ├── components/
│   │   ├── Media.tsx       Photo (full frame, blurred fill) or drawn fallback
│   │   ├── PhotoPanel.tsx  Main photo + "Use my photo" / Reset + zoom
│   │   ├── Lightbox.tsx    Full-screen photo viewer with tap-to-zoom
│   │   ├── Tokens.tsx      Tappable word chips + role inspector
│   │   ├── Legend.tsx      Colour key for word roles
│   │   ├── SayIt.tsx       Type / speak answer (Web Speech, el-GR)
│   │   ├── QuizShell.tsx   Session runner: start, questions, score screen
│   │   ├── questions/      Translate, Pick, Say, VocabPic, VocabWord
│   │   ├── FlashPhrases.tsx · VocabFlash.tsx · FocusPhoto.tsx
│   │   └── ProgressView.tsx
│   ├── hooks/
│   │   ├── usePhotos.ts    User photos saved in IndexedDB
│   │   └── useProgress.ts  Spaced-repetition progress, saved locally
│   ├── data/
│   │   ├── drills.ts       Phrase drills (sentence, English keys, tags, form note)
│   │   └── vocab.ts        Nouns and verbs (photo, marker position, example)
│   └── lib/
│       ├── lexicon.ts      Word → role + short note
│       ├── answerCheck.ts  Word-by-word Greek answer scoring (accent-aware)
│       ├── translate.ts    English answer grading (synonyms, my/his check)
│       ├── progress.ts     Leitner boxes, queue building, stats
│       ├── speak.ts        Greek text-to-speech
│       ├── utils.ts        Safe localStorage, shuffle
│       └── ui.ts           Shared UI class strings
├── index.html
├── tailwind.config.js      Colours: mat blue, belt red, gold, ink
├── vercel.json
└── package.json
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run typecheck  # optional strict TypeScript check
```

## Deploy (Vercel)

1. vercel.com/new → sign in with GitHub → Import **GREEKLEARNING**
2. Deploy (settings come from `vercel.json`)

Every push to `main` redeploys automatically.

## Voice input

"Say it" uses the browser's speech recognition in Greek (`el-GR`). Works in Safari (iOS/macOS) and Chrome on the deployed HTTPS site. Allow microphone access on first tap.
