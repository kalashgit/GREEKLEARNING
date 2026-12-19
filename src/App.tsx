import { useCallback, useEffect, useMemo, useState } from 'react';
import { DRILLS, TAGS, type TagId } from './data/drills';
import type { CheckResult } from './lib/answerCheck';
import { FOCUS } from './lib/ui';
import { shuffle, store } from './lib/utils';
import { usePhotos } from './hooks/usePhotos';
import { Media } from './components/Media';
import { PhotoPanel } from './components/PhotoPanel';
import { Tokens } from './components/Tokens';
import { Legend } from './components/Legend';
import { SayIt } from './components/SayIt';
import { MatchSession } from './components/MatchSession';

type Mode = 'flash' | 'pick' | 'say' | 'match';
type Filter = 'all' | TagId;

const MODES: [Mode, string][] = [['flash', 'Flashcard'], ['pick', 'Pick picture'], ['say', 'Say it'], ['match', 'Match']];

function readScore() {
  try {
    const value = JSON.parse(store.get('gbjj-score', '{"right":0,"tries":0}'));
    if (Number.isFinite(value.right) && Number.isFinite(value.tries)) return value as { right: number; tries: number };
  } catch { /* start with a clean score */ }
  return { right: 0, tries: 0 };
}

/* ---------- App ---------- */
export default function App() {
  const [mode, setMode] = useState<Mode>(() => { const m = store.get('gbjj-mode', 'flash'); return (['flash', 'pick', 'say', 'match'].includes(m) ? m : 'flash') as Mode; });
  const [filter, setFilter] = useState<Filter>(() => store.get('gbjj-filter', 'all') as Filter);
  const [idx, setIdx] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [activeTok, setActiveTok] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [sayResult, setSayResult] = useState<CheckResult | null>(null);
  const [score, setScore] = useState(readScore);
  const { photos, setPhoto, removePhoto } = usePhotos();

  const deck = useMemo(() => {
    const d = filter === 'all' ? DRILLS : DRILLS.filter(x => x.tags.includes(filter));
    return d.length ? d : DRILLS;
  }, [filter]);
  const item = deck[Math.min(idx, deck.length - 1)];

  useEffect(() => store.set('gbjj-mode', mode), [mode]);
  useEffect(() => store.set('gbjj-filter', filter), [filter]);
  useEffect(() => store.set('gbjj-score', JSON.stringify(score)), [score]);

  const options = useMemo(() => {
    const others = shuffle(DRILLS.filter(x => x.actionLabel !== item.actionLabel)).slice(0, 2);
    return shuffle([item, ...others]);
  }, [item, mode]);

  const reset = () => { setReveal(false); setActiveTok(null); setPicked(null); setSayResult(null); };
  const go = useCallback((step: number) => { setIdx(i => (i + step + deck.length) % deck.length); reset(); }, [deck.length]);

  const pick = useCallback((id: string) => {
    if (picked) return;
    setPicked(id);
    setScore(s => ({ right: s.right + (id === item.id ? 1 : 0), tries: s.tries + 1 }));
  }, [picked, item.id]);

  const onSay = (r: CheckResult) => { setSayResult(r); setScore(s => ({ right: s.right + (r.pass ? 1 : 0), tries: s.tries + 1 })); };
  const onSayReveal = () => { setReveal(true); setScore(s => ({ ...s, tries: s.tries + 1 })); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode === 'match') return;
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.target instanceof HTMLElement && e.target.closest('button') && [' ', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === ' ' && mode !== 'say') { e.preventDefault(); setReveal(r => !r); }
      else if (mode === 'pick' && ['1', '2', '3'].includes(e.key)) { const o = options[+e.key - 1]; if (o) pick(o.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, pick, mode, options]);

  const changeFilter = (f: Filter) => { setFilter(f); setIdx(0); reset(); };
  const changeMode = (m: Mode) => { setMode(m); reset(); };

  const sayDone = !!sayResult || reveal;
  const showBreakdown = mode === 'flash' ? reveal : mode === 'pick' ? picked !== null || reveal : sayDone;
  const showGreek = mode !== 'say' || sayDone;

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-night dark:text-white">
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Στο στρώμα <span className="font-medium text-ink/50 dark:text-white/50">Greek BJJ reps</span></h1>
          <nav className="flex w-full rounded-xl bg-ink/10 p-1 sm:w-auto dark:bg-white/10" aria-label="Practice mode">
            {MODES.map(([m, l]) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => changeMode(m)}
                className={`min-h-[44px] flex-1 rounded-lg px-3 text-sm font-semibold transition sm:flex-none sm:px-4 ${FOCUS} ${mode === m ? 'bg-white text-ink shadow' : 'text-ink/60 dark:text-white/60'}`}>{l}</button>
            ))}
          </nav>
        </header>

        <nav className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Filter drills">
          {TAGS.map(t => (
            <button key={t.id} type="button" aria-pressed={filter === t.id} onClick={() => changeFilter(t.id)}
              className={`min-h-[44px] flex-none rounded-full border-2 px-4 text-sm font-semibold transition ${FOCUS} ${filter === t.id ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-ink/15 dark:border-white/20'}`}>{t.label}</button>
          ))}
        </nav>

        <main id="main-content" tabIndex={-1} className={mode === 'match' ? 'mt-5' : 'mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]'}>
          {mode === 'match' ? <MatchSession key={filter} pool={deck} /> : <>
          {mode === 'pick' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-1" aria-label="Choose the matching picture">
              {options.map((o, n) => {
                const state = !picked ? '' : o.id === item.id ? 'ring-4 ring-emerald-500' : o.id === picked ? 'ring-4 ring-belt opacity-80' : 'opacity-40';
                return (
                  <button key={o.id} onClick={() => pick(o.id)} disabled={!!picked} aria-label={`Picture option ${n + 1}`} aria-pressed={picked === o.id}
                    className={`relative h-40 overflow-hidden rounded-xl text-left shadow-md transition md:h-[116px] ${FOCUS} ${state}`}>
                    <Media item={o} photo={photos[o.id]} compact />
                    <span aria-hidden="true" className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-white text-sm font-bold text-ink">{n + 1}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <PhotoPanel item={item} photo={photos[item.id]} hideHint={mode === 'say'}
              onAdd={f => setPhoto(item.id, f)} onRemove={() => removePhoto(item.id)} />
          )}

          <section className="flex flex-col gap-4" aria-label="Current Greek practice">
            <div className="flex items-center justify-between text-sm text-ink/55 dark:text-white/55">
              <span aria-live="polite" aria-atomic="true">{Math.min(idx, deck.length - 1) + 1} / {deck.length}</span>
              <span aria-live="polite" aria-atomic="true">Score {score.right}/{score.tries}</span>
            </div>

            {mode === 'say' && !sayDone && (
              <p className="text-2xl font-bold leading-tight sm:text-3xl">Say what's in the picture, in Greek.</p>
            )}
            {showGreek && (
              <p className="text-3xl font-bold leading-tight sm:text-4xl [text-wrap:balance]" lang="el">{item.greek}</p>
            )}

            {mode === 'pick' && (
              <p aria-live="polite" className={`text-[15px] font-semibold ${!picked ? 'text-ink/60 dark:text-white/60' : picked === item.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-belt'}`}>
                {!picked ? 'Pick the right picture. Tap or press 1–3.' : picked === item.id ? 'Correct.' : `Not quite: it's “${item.actionLabel}”.`}
              </p>
            )}

            {mode === 'say' && <SayIt item={item} result={sayResult} revealed={reveal} onResult={onSay} onReveal={onSayReveal} />}

            {showBreakdown ? (
              <>
                <Tokens item={item} active={activeTok} onPick={setActiveTok} marks={mode === 'say' ? sayResult : null} />
                <p className="rounded-lg border-l-4 border-gold bg-gold/15 px-4 py-3 text-[15px] font-medium" lang="el">{item.formNote}</p>
                <Legend />
              </>
            ) : mode !== 'say' && (
              <button onClick={() => setReveal(true)}
                className={`min-h-[52px] rounded-xl border-2 border-dashed border-ink/25 text-base font-semibold text-ink/70 transition hover:border-ink/50 dark:border-white/25 dark:text-white/70 ${FOCUS}`}>
                Show word breakdown <span className="ml-1 hidden rounded bg-ink/10 px-1.5 text-xs sm:inline dark:bg-white/15">Space</span>
              </button>
            )}

            <div className="mt-auto flex gap-3 pt-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous card"
                className={`min-h-[52px] flex-1 rounded-xl bg-ink/10 text-lg font-bold dark:bg-white/10 ${FOCUS}`}>←</button>
              <button type="button" onClick={() => go(1)} aria-label="Next card"
                className={`min-h-[52px] flex-[2] rounded-xl bg-ink text-lg font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>Next →</button>
            </div>
            <p className="hidden text-xs text-ink/45 sm:block dark:text-white/45">
              {mode === 'say' ? 'Enter: check · ← →: cards (outside the text box)' : `Space: breakdown · ← →: cards${mode === 'pick' ? ' · 1–3: answer' : ''}`}
            </p>
          </section>
          </>}
        </main>
      </div>
    </div>
  );
}
