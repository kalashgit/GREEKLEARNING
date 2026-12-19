import { useEffect, useMemo, useState } from 'react';
import type { DrillItem } from '../data/drills';
import { shuffle } from '../lib/utils';
import { FOCUS } from '../lib/ui';

const ROUND_SIZE = 5;
const FLASH_MS = 600;
type Phase = 'start' | 'run' | 'done';
type Scored = { id: string; right: boolean };

export function MatchSession({ pool }: { pool: DrillItem[] }) {
  const [phase, setPhase] = useState<Phase>('start');
  const [size, setSize] = useState(10);
  const [rounds, setRounds] = useState<string[][]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [left, setLeft] = useState<string[]>([]);
  const [right, setRight] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const [results, setResults] = useState<Scored[]>([]);
  const [message, setMessage] = useState('');

  const byId = useMemo(() => new Map(pool.map(item => [item.id, item])), [pool]);
  const roundIds = rounds[roundIdx] ?? [];
  const sessionCount = rounds.reduce((count, round) => count + round.length, 0);
  const completedCount = roundIdx * ROUND_SIZE + matched.length;

  useEffect(() => {
    if (!wrong) return;
    const timer = window.setTimeout(() => {
      setSelL(null);
      setSelR(null);
      setWrong(false);
      setMessage('Try again.');
    }, FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [wrong]);

  const openRound = (ids: string[]) => {
    setLeft(shuffle(ids));
    setRight(shuffle(ids));
    setMatched([]);
    setSelL(null);
    setSelR(null);
    setWrong(false);
  };

  const start = (ids = shuffle(pool.map(item => item.id)).slice(0, size)) => {
    if (!ids.length) return;
    const nextRounds: string[][] = [];
    for (let i = 0; i < ids.length; i += ROUND_SIZE) {
      nextRounds.push(ids.slice(i, i + ROUND_SIZE));
    }
    setRounds(nextRounds);
    setRoundIdx(0);
    setMissed([]);
    setResults([]);
    openRound(nextRounds[0]);
    setMessage('Tap a Greek sentence, then its English translation.');
    setPhase('run');
  };

  const finishRound = (missedIds: string[]) => {
    const scored = roundIds.map(id => ({ id, right: !missedIds.includes(id) }));
    const all = [...results, ...scored];
    if (roundIdx + 1 >= rounds.length) {
      setResults(all);
      setPhase('done');
      return;
    }
    setResults(all);
    setRoundIdx(roundIdx + 1);
    openRound(rounds[roundIdx + 1]);
    setMessage('Next round.');
  };

  const tryPair = (l: string, r: string) => {
    if (l === r) {
      const nextMatched = [...matched, l];
      setMatched(nextMatched);
      setSelL(null);
      setSelR(null);
      setMessage(missed.includes(l) ? 'Correct, but this phrase was missed earlier.' : 'Correct.');
      if (nextMatched.length === roundIds.length) finishRound(missed);
      return;
    }

    const addedMisses = [l, r].filter(id => !missed.includes(id));
    if (addedMisses.length) setMissed([...missed, ...addedMisses]);
    setWrong(true);
    setMessage('Not a pair.');
  };

  const pickLeft = (id: string) => {
    if (wrong || matched.includes(id)) return;
    if (selL === id) {
      setSelL(null);
      return;
    }
    setSelL(id);
    if (selR !== null) tryPair(id, selR);
  };

  const pickRight = (id: string) => {
    if (wrong || matched.includes(id)) return;
    if (selR === id) {
      setSelR(null);
      return;
    }
    setSelR(id);
    if (selL !== null) tryPair(selL, id);
  };

  const tone = (id: string, selected: boolean) => {
    if (matched.includes(id)) return 'border-emerald-500 bg-emerald-500/15 opacity-70';
    if (selected && wrong) return 'border-belt bg-belt/15';
    if (selected) return 'border-mat ring-4 ring-mat/30';
    return 'border-ink/15 dark:border-white/20';
  };

  if (phase === 'start') {
    const count = Math.min(size, pool.length);
    const roundsCount = Math.ceil(count / ROUND_SIZE);
    return (
      <section className="mx-auto mt-6 max-w-xl rounded-2xl border-2 border-ink/10 p-5 dark:border-white/15">
        <h2 className="text-2xl font-extrabold">Match</h2>
        <p className="mt-1 text-ink/70 dark:text-white/70">Pair each Greek sentence with its English action label. A phrase scores only if it is paired correctly on the first try.</p>
        <p className="mt-5 text-sm font-semibold">Drills</p>
        <div className="mt-1 flex gap-2" role="group" aria-label="Session length">
          {([5, 10, 20] as const).map(option => (
            <button key={option} type="button" aria-pressed={size === option} onClick={() => setSize(option)}
              className={`min-h-[44px] flex-1 rounded-lg border-2 text-sm font-semibold ${FOCUS} ${size === option ? 'border-mat bg-mat text-white' : 'border-ink/15 dark:border-white/20'}`}>
              {option}
            </button>
          ))}
        </div>
        <p className="mt-4 text-[15px] font-medium">
          {count ? `${count} drills in ${roundsCount} ${roundsCount === 1 ? 'round' : 'rounds'} of up to 5.` : 'No drills in this filter yet.'}
        </p>
        <button type="button" onClick={() => start()} disabled={!count}
          className={`mt-4 min-h-[56px] w-full rounded-xl bg-mat text-lg font-bold text-white disabled:opacity-40 ${FOCUS}`}>
          Start session
        </button>
      </section>
    );
  }

  if (phase === 'done') {
    const correct = results.filter(result => result.right).length;
    const accuracy = results.length ? Math.round((correct / results.length) * 100) : 0;
    const missedItems = results.filter(result => !result.right)
      .map(result => byId.get(result.id)).filter((item): item is DrillItem => !!item);
    const scoreTone = accuracy >= 80 ? 'text-emerald-600 dark:text-emerald-400' : accuracy >= 50 ? 'text-gold' : 'text-belt';

    return (
      <section className="mx-auto mt-6 max-w-xl">
        <div className="rounded-2xl border-2 border-ink/10 p-5 text-center dark:border-white/15">
          <p className="text-sm font-semibold text-ink/60 dark:text-white/60">Match · score</p>
          <p className={`mt-1 text-7xl font-extrabold leading-none ${scoreTone}`} aria-label={`Accuracy ${accuracy}%`}>{accuracy}%</p>
          <p className="mt-2 text-lg font-semibold">{correct} of {results.length} paired right first try</p>
        </div>
        {missedItems.length > 0 && (
          <div className="mt-4 rounded-2xl bg-ink/5 p-4 dark:bg-white/5">
            <p className="font-bold">To repeat</p>
            <ul className="mt-2 divide-y divide-ink/10 dark:divide-white/10">
              {missedItems.map(item => (
                <li key={item.id} className="py-2">
                  <p className="font-semibold" lang="el">{item.greek}</p>
                  <p className="text-sm text-ink/65 dark:text-white/65">{item.actionLabel}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          {missedItems.length > 0 && (
            <button type="button" onClick={() => start(missedItems.map(item => item.id))}
              className={`min-h-[52px] flex-1 rounded-xl bg-belt text-base font-bold text-white ${FOCUS}`}>
              Practise the {missedItems.length} missed
            </button>
          )}
          <button type="button" onClick={() => setPhase('start')}
            className={`min-h-[52px] flex-1 rounded-xl bg-ink text-base font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>
            New session
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10 dark:bg-white/15" role="progressbar"
          aria-valuemin={0} aria-valuemax={sessionCount} aria-valuenow={completedCount}>
          <div className="h-full rounded-full bg-mat transition-all" style={{ width: `${(completedCount / sessionCount) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums">Round {roundIdx + 1}/{rounds.length}</span>
        <button type="button" onClick={() => setPhase('start')}
          className={`min-h-[36px] rounded-lg px-2 text-sm text-ink/60 underline dark:text-white/60 ${FOCUS}`}>End</button>
      </div>
      <p className="mb-3 min-h-6 text-[15px] font-semibold" aria-live="polite">{message}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2" role="group" aria-label="Greek sentences">
          {left.map(id => {
            const item = byId.get(id);
            if (!item) return null;
            const isMatched = matched.includes(id);
            return (
              <button key={`left-${id}`} type="button" lang="el" disabled={isMatched}
                aria-pressed={selL === id} onClick={() => pickLeft(id)}
                className={`min-h-[72px] rounded-xl border-2 p-3 text-left text-[15px] font-semibold leading-snug transition ${FOCUS} ${tone(id, selL === id)}`}>
                {item.greek}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2" role="group" aria-label="English translations">
          {right.map(id => {
            const item = byId.get(id);
            if (!item) return null;
            const isMatched = matched.includes(id);
            return (
              <button key={`right-${id}`} type="button" lang="en" disabled={isMatched}
                aria-pressed={selR === id} onClick={() => pickRight(id)}
                className={`min-h-[72px] rounded-xl border-2 p-3 text-left text-[15px] leading-snug transition ${FOCUS} ${tone(id, selR === id)}`}>
                {item.actionLabel}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
