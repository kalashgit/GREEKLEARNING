import { useState } from 'react';
import { DRILLS, TAGS } from '../data/drills';
import { NOUNS, VERBS, VOCAB, vocabLabel } from '../data/vocab';
import {
  accuracyOf, buildQueue, counts, isDue, masteryPct, streak, type ProgressData,
} from '../lib/progress';
import { FOCUS } from '../lib/ui';

export type Go = (tab: 'phrases' | 'vocab', mode: string, kind?: 'all' | 'noun' | 'verb') => void;

const MODE_NAME: Record<string, string> = {
  translate: 'Translate', pick: 'Pick picture', say: 'Say it', pic: 'Picture → Greek', word: 'Greek → English',
};

const toneOf = (n: number) => (n >= 80 ? 'bg-emerald-500' : n >= 50 ? 'bg-gold' : 'bg-belt');

function Bar({ label, pctNum, extra }: { label: string; pctNum: number; extra?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm"><span className="font-semibold">{label}</span><span className="tabular-nums text-ink/60 dark:text-white/60">{extra ?? `${pctNum}%`}</span></div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-ink/10 dark:bg-white/15"><div className={`h-full rounded-full ${toneOf(pctNum)}`} style={{ width: `${pctNum}%` }} /></div>
    </div>
  );
}

export function ProgressView({ data, onGo, onReset }: { data: ProgressData; onGo: Go; onReset: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const now = Date.now();
  const phraseIds = DRILLS.map(d => d.id);
  const nounIds = NOUNS.map(w => w.id);
  const verbIds = VERBS.map(w => w.id);
  const allIds = [...phraseIds, ...VOCAB.map(w => w.id)];

  const all = counts(allIds, data, now);
  const acc = accuracyOf(allIds, data);
  const sets = [
    { key: 'Phrases', ids: phraseIds, go: () => onGo('phrases', 'translate') },
    { key: 'Nouns', ids: nounIds, go: () => onGo('vocab', 'pic', 'noun') },
    { key: 'Verbs', ids: verbIds, go: () => onGo('vocab', 'pic', 'verb') },
  ];

  const label = new Map<string, { primary: string; secondary: string }>();
  DRILLS.forEach(d => label.set(d.id, { primary: d.greek, secondary: d.english }));
  VOCAB.forEach(w => label.set(w.id, { primary: vocabLabel(w), secondary: w.english }));
  const weak = allIds
    .filter(id => (data.cards[id]?.miss ?? 0) > 0)
    .sort((a, b) => {
      const A = data.cards[a], B = data.cards[b];
      return B.miss / B.seen - A.miss / A.seen || B.miss - A.miss;
    }).slice(0, 5);

  const sessions = data.sessions.slice(-10);
  const locked = buildQueue(phraseIds, data, 'smart', 10, now).locked + buildQueue(VOCAB.map(w => w.id), data, 'smart', 10, now).locked;
  const empty = data.sessions.length === 0 && all.new === all.total;

  return (
    <div className="mt-5 flex flex-col gap-6">
      {empty && (
        <div className="rounded-2xl border-2 border-dashed border-ink/20 p-5 dark:border-white/25">
          <p className="text-lg font-bold">Nothing tracked yet.</p>
          <p className="mt-1 text-ink/70 dark:text-white/70">Run a session in Translate, Pick picture, Say it, or the Vocab quizzes. Your scores and what to practise next show up here.</p>
          <button onClick={() => onGo('phrases', 'translate')} className={`mt-3 min-h-[48px] rounded-xl bg-mat px-5 font-bold text-white ${FOCUS}`}>Start with Translate</button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          ['Streak', `${streak(data, now)}`, 'days'],
          ['Mastered', `${all.mastered}/${all.total}`, 'cards'],
          ['Accuracy', acc === null ? '–' : `${acc}%`, 'all time'],
        ].map(([l, v, s]) => (
          <div key={l} className="rounded-2xl bg-ink/5 px-2 py-4 dark:bg-white/5">
            <p className="text-3xl font-extrabold leading-none tabular-nums">{v}</p>
            <p className="mt-1 text-sm font-semibold">{l}</p><p className="text-xs text-ink/55 dark:text-white/55">{s}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-xl font-extrabold">Where you are</h2>
        <div className="mt-3 flex flex-col gap-3">
          {sets.map(s => {
            const c = counts(s.ids, data, now);
            return (
              <div key={s.key} className="rounded-2xl border-2 border-ink/10 p-4 dark:border-white/15">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-lg font-bold">{s.key} <span className="text-sm font-medium text-ink/55 dark:text-white/55">{masteryPct(s.ids, data)}% mastery</span></p>
                  <button onClick={s.go} className={`min-h-[40px] rounded-lg bg-ink px-4 text-sm font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>
                    {c.due > 0 ? `Review ${c.due} due` : 'Practise'}
                  </button>
                </div>
                <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-ink/10 dark:bg-white/15" role="img"
                  aria-label={`${c.mastered} mastered, ${c.learning} learning, ${c.new} new`}>
                  <div className="bg-emerald-500" style={{ width: `${(c.mastered / c.total) * 100}%` }} />
                  <div className="bg-gold" style={{ width: `${(c.learning / c.total) * 100}%` }} />
                </div>
                <p className="mt-2 text-sm text-ink/65 dark:text-white/65">{c.mastered} mastered · {c.learning} learning · {c.new} new</p>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-ink/65 dark:text-white/65">
          {all.due > 0 ? `${all.due} cards are due for review. ` : 'You are caught up. '}
          {locked > 0 ? `${locked} more cards unlock as you master the ones you are learning.` : 'Every card is unlocked.'}
        </p>
      </section>

      <section>
        <h2 className="text-xl font-extrabold">Phrase skills</h2>
        <div className="mt-3 flex flex-col gap-3">
          {TAGS.filter(t => t.id !== 'all').map(t => {
            const ids = DRILLS.filter(d => d.tags.includes(t.id as never)).map(d => d.id);
            return <Bar key={t.id} label={t.label} pctNum={masteryPct(ids, data)} />;
          })}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-extrabold">Recent sessions</h2>
        {sessions.length === 0 ? <p className="mt-2 text-ink/65 dark:text-white/65">No sessions yet.</p> : (
          <>
            <div className="mt-3 flex h-28 items-end gap-1.5 rounded-xl bg-ink/5 p-2 dark:bg-white/5" role="img" aria-label="Accuracy of your last sessions">
              {sessions.map(s => (
                <div key={s.t} className="flex h-full flex-1 flex-col justify-end">
                  <div className={`w-full rounded-t ${toneOf(s.accuracy)}`} style={{ height: `${Math.max(4, s.accuracy)}%` }} title={`${s.accuracy}%`} />
                </div>
              ))}
            </div>
            <ul className="mt-3 divide-y divide-ink/10 text-sm dark:divide-white/10">
              {sessions.slice().reverse().slice(0, 6).map(s => (
                <li key={s.t} className="flex items-center justify-between py-2">
                  <span><span className="font-semibold">{MODE_NAME[s.mode] ?? s.mode}</span> <span className="text-ink/55 dark:text-white/55">· {new Date(s.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {s.n} cards</span></span>
                  <span className="font-extrabold tabular-nums">{s.accuracy}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section>
        <h2 className="text-xl font-extrabold">Weak spots</h2>
        {weak.length === 0 ? <p className="mt-2 text-ink/65 dark:text-white/65">Nothing missed yet.</p> : (
          <ul className="mt-2 divide-y divide-ink/10 dark:divide-white/10">
            {weak.map(id => { const l = label.get(id)!; const s = data.cards[id]; return (
              <li key={id} className="flex items-start justify-between gap-3 py-2">
                <div><p className="font-semibold" lang="el">{l.primary}</p><p className="text-sm text-ink/65 dark:text-white/65">{l.secondary}</p></div>
                <span className="shrink-0 text-sm tabular-nums text-belt">{s.miss} missed{isDue(s, now) ? ' · due' : ''}</span>
              </li>); })}
          </ul>
        )}
      </section>

      <div className="border-t border-ink/10 pt-4 dark:border-white/10">
        {confirm ? (
          <div className="flex items-center gap-3">
            <button onClick={() => { onReset(); setConfirm(false); }} className={`min-h-[44px] rounded-xl bg-belt px-4 font-bold text-white ${FOCUS}`}>Yes, erase progress</button>
            <button onClick={() => setConfirm(false)} className={`min-h-[44px] rounded-xl px-4 font-semibold underline ${FOCUS}`}>Cancel</button>
          </div>
        ) : (
          <button onClick={() => setConfirm(true)} className={`min-h-[44px] text-sm text-ink/55 underline dark:text-white/55 ${FOCUS}`}>Reset progress</button>
        )}
        <p className="mt-2 text-xs text-ink/45 dark:text-white/45">Progress is saved in this browser on this device.</p>
      </div>
    </div>
  );
}
