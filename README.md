# GREEKLEARNING — Greek BJJ Reps

Practice Greek Brazilian Jiu-Jitsu mat phrases with real photos, word-by-word breakdowns, and voice.
Vite + React + TypeScript + Tailwind. Deploys to Vercel with zero config.

## Modes

| Mode | You see | You do |
|---|---|---|
| **Flashcard** | Photo + Greek sentence | Reveal the word breakdown, tap words for their role |
| **Pick picture** | Greek sentence | Choose the matching photo out of 3 |
| **Say it** | Photo only | Type or speak the Greek; checked word by word |

Filters: core verbs (κρατάω · βάζω · τραβάω), singular/plural, μου vs του, guard & movement.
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
│   │   └── SayIt.tsx       Type / speak answer (Web Speech, el-GR)
│   ├── hooks/
│   │   └── usePhotos.ts    User photos saved in IndexedDB
│   ├── data/
│   │   └── drills.ts       All drills (sentence, label, tags, form note)
│   └── lib/
│       ├── lexicon.ts      Word → role + short note
│       ├── answerCheck.ts  Word-by-word answer scoring (accent-aware)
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
