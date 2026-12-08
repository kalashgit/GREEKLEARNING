import { useMemo, useRef, useState, type ReactNode } from 'react';
import { buildQueue, counts, credit, type Result, type SessionType } from '../lib/progress';
import type { useProgress } from '../hooks/useProgress';
import { FOCUS } from '../lib/ui';
import { Seg } from './Seg';

/** What each question component receives. */
export interface QuizApi {
  /** Set (or change) this card's result. It is saved when you press Next. */
  answer: (r: Result) => void;
  next: () => void;
  pending: Result | null;
  index: number;
  total: number;
}

interface ShellProps<T extends { id: string }> {
  deck: 'phrases' | 'vocab';
  modeKey: string;
  title: string;
  intro: string;
  pool: T[];
  prog: ReturnType<typeof useProgress>;
  describe: (item: T) => { primary: string; secondary: string };
  renderQuestion: (item: T, api: QuizApi) => ReactNode;
}

const TYPE_HELP: Record<SessionType, string> = {
  smart: 'Reviews what is due, then adds new cards as you master others.',
  weak: 'Only the cards you miss most.',
  all: 'A random mix from everything.',
};

export function NextBar({ api }: { api: QuizApi }) {
  if (api.pending === null) return null;
  const last = api.index + 1 >= api.total;
  return (
    <button onClick={api.next} autoFocus
      className={`min-h-[52px] w-full rounded-xl bg-ink text-lg font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>
      {last ? 'Finish and see score' : 'Next →'}
    </button>
  );
}

const pct = (n: number) => `${Math.round(n)}%`;

export function QuizShell<T extends { id: string }>(p: ShellProps<T>) {
  const { data, record, addSession } = p.prog;
  const ids = useMemo(() => p.pool.map(x => x.id), [p.pool]);
  const byId = useMemo(() => new Map(p.pool.map(x => [x.id, x])), [p.pool]);

  const [phase, setPhase] = useState<'start' | 'run' | 'done'>('start');
  const [type, setType] = useState<SessionType>('smart');
  const [size, setSize] = useState(10);
  const [queue, setQueue] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<{ id: string; r: Result }[]>([]);
  const [pending, setPending] = useState<Result | null>(null);
  const before = useRef(counts(ids, data));

  const preview = useMemo(() => buildQueue(ids, data, type, size), [ids, data, type, size]);
  const c = counts(ids, data);

  const start = (override?: string[]) => {
    const q = override ?? buildQueue(ids, data, type, size).ids;
    if (!q.length) return;
    before.current = counts(ids, data);
    setQueue(q); setIdx(0); setResults([]); setPending(null); setPhase('run');
  };

  const finish = (res: { id: string; r: Result }[]) => {
    const n = res.length;
    const right = res.filter(x => x.r === 'right').length;
    const close = res.filter(x => x.r === 'close').length;
    addSession({
      t: Date.now(), deck: p.deck, mode: p.modeKey, n, right, close, miss: n - right - close,
      accuracy: Math.round((res.reduce((a, x) => a + credit(x.r), 0) / n) * 100),
    });
    setPhase('done');
  };

  const next = () => {
    if (pending === null) return;
    const res = [...results, { id: queue[idx], r: pending }];
    record(queue[idx], pending);
    setResults(res); setPending(null);
    if (idx + 1 >= queue.length) finish(res); else setIdx(idx + 1);
  };

  const endEarly = () => {
    let res = results;
    if (pending !== null) { res = [...results, { id: queue[idx], r: pending }]; record(queue[idx], pending); setResults(res); setPending(null); }
    if (res.length) finish(res); else setPhase('start');
  };

  /* ---------------- start ---------------- */
  if (phase === 'start') {
    const sizes = [5, 10, 20].filter(s => s <= Math.max(5, ids.length)) as number[];
    const nothing = preview.ids.length === 0;
    return (
      <section className="mx-auto mt-6 max-w-xl rounded-2xl border-2 border-ink/10 p-5 dark:border-white/15">
        <h2 className="text-2xl font-extrabold">{p.title}</h2>
        <p className="mt-1 text-ink/70 dark:text-white/70">{p.intro}</p>

        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {[['Due', c.due], ['New', c.new], ['Learning', c.learning], ['Mastered', c.mastered]].map(([l, n]) => (
            <div key={l as string} className="rounded-xl bg-ink/5 py-2 dark:bg-white/5">
              <div className="text-2xl font-extrabold leading-none">{n}</div>
              <div className="mt-1 text-xs text-ink/60 dark:text-white/60">{l}</div>
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm font-semibold">Session</p>
        <Seg label="Session type" value={type} onChange={setType} className="mt-1"
          options={[['smart', 'Smart'], ['weak', 'Weak spots'], ['all', 'Random']]} />
        <p className="mt-1 text-sm text-ink/60 dark:text-white/60">{TYPE_HELP[type]}</p>

        <p className="mt-4 text-sm font-semibold">Cards</p>
        <Seg label="Session length" value={size} onChange={setSize} className="mt-1"
          options={sizes.map(s => [s, String(s)] as [number, string])} />

        <p className="mt-4 text-[15px] font-medium">
          {nothing
            ? 'No cards here yet. Run a Smart session first.'
            : type === 'smart'
              ? `${preview.ids.length} cards: ${preview.due} review · ${preview.fresh} new${preview.extra ? ` · ${preview.extra} extra practice` : ''}`
              : `${preview.ids.length} cards`}
          {preview.locked > 0 && type === 'smart' && !nothing && (
            <span className="block text-sm font-normal text-ink/60 dark:text-white/60">{preview.locked} more unlock as you master cards.</span>
          )}
        </p>

        <button onClick={() => start()} disabled={nothing}
          className={`mt-4 min-h-[56px] w-full rounded-xl bg-mat text-lg font-bold text-white disabled:opacity-40 ${FOCUS}`}>Start session</button>
      </section>
    );
  }

  /* ---------------- done ---------------- */
  if (phase === 'done') {
    const n = results.length;
    const right = results.filter(x => x.r === 'right').length;
    const close = results.filter(x => x.r === 'close').length;
    const miss = n - right - close;
    const acc = (results.reduce((a, x) => a + credit(x.r), 0) / n) * 100;
    const prev = data.sessions.filter(s => s.deck === p.deck && s.mode === p.modeKey).slice(0, -1).slice(-5);
    const prevAvg = prev.length ? prev.reduce((a, s) => a + s.accuracy, 0) / prev.length : null;
    const missed = results.filter(x => x.r !== 'right').map(x => byId.get(x.id)).filter(Boolean) as T[];
    const now = counts(ids, data);
    const tone = acc >= 80 ? 'text-emerald-600 dark:text-emerald-400' : acc >= 50 ? 'text-gold' : 'text-belt';
    const verdict = acc >= 90 ? 'Excellent.' : acc >= 80 ? 'Strong session.' : acc >= 50 ? 'Getting there.' : 'Rough one. The misses below are what to repeat.';
    return (
      <section className="mx-auto mt-6 max-w-xl">
        <div className="rounded-2xl border-2 border-ink/10 p-5 text-center dark:border-white/15">
          <p className="text-sm font-semibold text-ink/60 dark:text-white/60">{p.title} · score</p>
          <p className={`mt-1 text-7xl font-extrabold leading-none ${tone}`} aria-label={`Accuracy ${pct(acc)}`}>{pct(acc)}</p>
          <p className="mt-2 text-lg font-semibold">{verdict}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[['Right', right, 'text-emerald-600 dark:text-emerald-400'], ['Close', close, 'text-gold'], ['Missed', miss, 'text-belt']].map(([l, v, cl]) => (
              <div key={l as string} className="rounded-xl bg-ink/5 py-2 dark:bg-white/5">
                <div className={`text-2xl font-extrabold leading-none ${cl}`}>{v}</div>
                <div className="mt-1 text-xs text-ink/60 dark:text-white/60">{l}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink/70 dark:text-white/70">
            {prevAvg !== null && <>{acc >= prevAvg ? '▲' : '▼'} {Math.abs(Math.round(acc - prevAvg))} pts vs your last {prev.length} {prev.length === 1 ? 'session' : 'sessions'}. </>}
            Mastered {before.current.mastered} → {now.mastered} of {now.total}.
          </p>
        </div>

        {missed.length > 0 && (
          <div className="mt-4 rounded-2xl bg-ink/5 p-4 dark:bg-white/5">
            <p className="font-bold">To repeat</p>
            <ul className="mt-2 divide-y divide-ink/10 dark:divide-white/10">
              {missed.map(m => { const d = p.describe(m); return (
                <li key={m.id} className="py-2">
                  <p className="font-semibold" lang="el">{d.primary}</p>
                  <p className="text-sm text-ink/65 dark:text-white/65">{d.secondary}</p>
                </li>); })}
            </ul>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          {missed.length > 0 && (
            <button onClick={() => start(missed.map(m => m.id))}
              className={`min-h-[52px] flex-1 rounded-xl bg-belt text-base font-bold text-white ${FOCUS}`}>Practise the {missed.length} missed</button>
          )}
          <button onClick={() => setPhase('start')}
            className={`min-h-[52px] flex-1 rounded-xl bg-ink text-base font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>New session</button>
        </div>
      </section>
    );
  }

  /* ---------------- run ---------------- */
  const item = byId.get(queue[idx]);
  if (!item) { setPhase('start'); return null; }
  const done = results.length + (pending !== null ? 1 : 0);
  const soFar = results.length ? (results.reduce((a, x) => a + credit(x.r), 0) / results.length) * 100 : null;
  const api: QuizApi = { answer: setPending, next, pending, index: idx, total: queue.length };

  return (
    <section className="mt-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={done}>
          <div className="h-full rounded-full bg-mat transition-all" style={{ width: `${(done / queue.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums">{idx + 1}/{queue.length}</span>
        {soFar !== null && <span className="text-sm tabular-nums text-ink/60 dark:text-white/60">{pct(soFar)}</span>}
        <button onClick={endEarly} className={`min-h-[36px] rounded-lg px-2 text-sm text-ink/60 underline dark:text-white/60 ${FOCUS}`}>End</button>
      </div>
      <div key={`${item.id}-${idx}`}>{p.renderQuestion(item, api)}</div>
    </section>
  );
}
