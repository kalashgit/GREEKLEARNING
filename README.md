# GREEKLEARNING — Greek BJJ Reps

Practice practical spoken Greek for Brazilian Jiu-Jitsu with visual drills, word-by-word breakdowns, active recall and voice input.

Built with Vite, React, TypeScript and Tailwind. Designed mobile-first for iPhone and deployable to Vercel.

## Learning modes

| Mode | You see | You do |
|---|---|---|
| **Flashcard** | Photo + Greek sentence | Recall, reveal the word breakdown, inspect each word's role |
| **Pick picture** | Greek sentence + three photos | Match the sentence to the correct action |
| **Say it** | Photo only | Type or dictate the Greek; get word-by-word feedback |

Filters cover core verbs, singular/plural forms, possessives and guard/movement. Your selected mode, filter, score and custom photos stay in browser storage. Custom photos are stored locally in IndexedDB.

## iPhone home-screen installation

1. Deploy the app to an HTTPS host (Vercel is configured in this repository).
2. Open the deployed URL in **Safari** on your iPhone.
3. Tap **Share** → **Add to Home Screen**.
4. Keep **Open as Web App** enabled if Safari shows that option, then tap **Add**.

The app manifest requests standalone display and the iOS web-app metadata supports the home-screen experience. The service worker caches the app shell and same-origin files after the first successful visit.

## Offline and voice notes

- Open the app online at least once so the service worker can install and cache the shell and the files you visit.
- Previously visited app screens and cached same-origin assets can then load offline. First-time pages/assets cannot be downloaded while offline.
- Your progress and custom photos are stored on that device/browser; they do not sync between devices.
- Browser speech recognition is not consistently available in an iOS home-screen web app. Use the iPhone Greek keyboard's Dictation microphone in **Say it** mode when the in-app microphone is unavailable.
- The Google-hosted font is an enhancement only; system fonts remain as a fallback.

## Accessibility

- Keyboard navigation for the practice controls.
- Visible focus indicators and a skip-to-practice link.
- Touch targets of at least 44px for primary controls.
- Semantic labels, Greek language tags and live feedback for word inspection.
- Reduced-motion preference support and system dark mode.

## Run locally

```bash
npm install
npm run dev
npm run build
npm run typecheck
```

## Deploy with Vercel

1. Import **kalashgit/GREEKLEARNING** at vercel.com/new.
2. Keep the framework preset as Vite.
3. Build command: `npm run build`; output directory: `dist`.
4. Deploy. Pushes to the connected production branch redeploy automatically.

## Add a drill or photo

See [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md). Drill content lives in `src/data/drills.ts`; add its photo as `public/photos/<drill-id>.jpg`.
