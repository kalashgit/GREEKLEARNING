# GREEKLEARNING — Greek BJJ Reps

Practice practical spoken Greek for Brazilian Jiu-Jitsu with real photos, word-by-word breakdowns and speaking practice.

Built with Vite, React, TypeScript and Tailwind. Designed mobile-first and deployable to Vercel.

## Practice modes

| Mode | You see | You do |
|---|---|---|
| **Flashcard** | Photo + Greek sentence | Reveal the word breakdown and tap words for their role |
| **Pick picture** | Greek sentence + three photos | Choose the matching photo |
| **Say it** | Photo only | Type or dictate the Greek; answers are checked word by word |
| **Match** | Five Greek sentences and English action labels at a time | Pair each sentence with its translation; only first-try matches count |

Match sessions use 5, 10 or 20 random drills from the selected filter and offer missed drills for another round. Filters cover core verbs, singular/plural, possessives and guard/movement. Keyboard shortcuts: `Space` for breakdown, `←` / `→` for cards, `1–3` to answer in Pick picture.

## Install on iPhone

1. Deploy the app to an HTTPS host (Vercel is configured for this project).
2. Open the deployed URL in **Safari** on the iPhone.
3. Tap **Share** → **Add to Home Screen**.
4. Keep **Open as Web App** enabled if Safari shows that option, then tap **Add**.

Launch it from the new home-screen icon. It opens in its own app window rather than a normal Safari tab.

## Offline behaviour

- The service worker caches the app shell, built JavaScript/CSS and all 19 bundled drill photos.
- After the first successful load and service-worker installation, the trainer can reopen without a connection.
- Your score, selected mode and filter are saved in this browser.
- Replacement photos are stored locally in IndexedDB on that device; they are not uploaded or synced.
- Speech recognition depends on browser/iOS support and may need a network connection. If it is unavailable in the installed app, use the Greek keyboard's Dictation or type the answer. Offline app access does not guarantee offline speech recognition.
- The Google-hosted font is an enhancement only; system fonts remain as a fallback.

When a new version is deployed, open the app once while online so its service worker can install the updated cache.

## Accessibility

- Large touch targets, visible keyboard focus and semantic labels for controls.
- A skip-to-practice link and keyboard navigation for practice controls.
- Screen-reader announcements for score and answer feedback.
- Reduced-motion preference is respected.
- Colour is not the only signal for correct/incorrect answers; text feedback is also shown.

## Project structure

```
GREEKLEARNING/
├── docs/
│   ├── BLUEPRINT.md
│   └── CONTENT-GUIDE.md
├── public/
│   ├── photos/             One photo per drill: <drill-id>.jpg
│   ├── manifest.webmanifest
│   ├── sw.js               Offline app-shell and photo cache
│   ├── apple-touch-icon.png
│   └── icon-512.png
├── src/
│   ├── App.tsx
│   ├── components/
│   ├── data/drills.ts
│   ├── hooks/usePhotos.ts
│   └── lib/
├── index.html
├── package.json
├── vercel.json
└── vite.config.ts
```

## Run locally

```bash
npm install
npm run dev
npm run build
npm run typecheck
```

## Deploy

Import **kalashgit/GREEKLEARNING** into Vercel and deploy with the repository's existing configuration. Pushes to `main` trigger redeployment when the Vercel project is connected.

## Voice input

“Say it” uses browser speech recognition with the Greek locale (`el-GR`). Allow microphone access when prompted. On iPhone, the keyboard microphone with a Greek keyboard is the fallback; speech recognition support differs between Safari tabs and installed web apps.

## Add a drill or photo

See [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md). Drill content lives in `src/data/drills.ts`; add its photo as `public/photos/<drill-id>.jpg`.
