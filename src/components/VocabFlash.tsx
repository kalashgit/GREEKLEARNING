import { useEffect, useState } from 'react';
import { DRILLS } from '../data/drills';
import { vocabLabel, type VocabItem } from '../data/vocab';
import type { CardStat } from '../lib/progress';
import { FOCUS } from '../lib/ui';
import { FocusPhoto } from './FocusPhoto';
import { SpeakButton } from './SpeakButton';
import { StatusBadge } from './StatusBadge';
import { VocabDetail } from './VocabDetail';

// Picture flashcards for nouns and verbs. Free browsing: nothing is scored.
export function VocabFlash({ deck, stats }: { deck: VocabItem[]; stats: Record<string, CardStat> }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const item = deck[Math.min(idx, deck.length - 1)];
  const drill = DRILLS.find(d => d.id === item.example);

  const go = (step: number) => { setIdx(i => (i + step + deck.length) % deck.length); setFlipped(false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') { e.preventDefault(); setFlipped(f => !f); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <FocusPhoto photo={item.photo} alt={item.english} focus={item.kind === 'noun' ? item.focus : undefined} />
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-sm text-ink/55 dark:text-white/55">
          <span>{Math.min(idx, deck.length - 1) + 1} / {deck.length} · {item.kind === 'noun' ? 'Noun' : 'Verb'}</span>
          <StatusBadge stat={stats[item.id]} />
        </div>
        {flipped ? (
          <>
            <p className="text-5xl font-extrabold leading-tight" lang="el">{vocabLabel(item)}</p>
            <div><SpeakButton text={vocabLabel(item)} /></div>
            <VocabDetail item={item} drill={drill} />
          </>
        ) : (
          <>
            <p className="text-2xl font-bold leading-tight">
              {item.kind === 'noun' ? 'What is the circled part called in Greek?' : 'What is this movement called? (verb)'}
            </p>
            <button onClick={() => setFlipped(true)}
              className={`min-h-[52px] rounded-xl border-2 border-dashed border-ink/25 text-base font-semibold text-ink/70 hover:border-ink/50 dark:border-white/25 dark:text-white/70 ${FOCUS}`}>
              Show the word
            </button>
          </>
        )}
        <div className="mt-auto flex gap-3 pt-2">
          <button onClick={() => go(-1)} aria-label="Previous card" className={`min-h-[52px] flex-1 rounded-xl bg-ink/10 text-lg font-bold dark:bg-white/10 ${FOCUS}`}>←</button>
          <button onClick={() => go(1)} aria-label="Next card" className={`min-h-[52px] flex-[2] rounded-xl bg-ink text-lg font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>Next →</button>
        </div>
      </section>
    </div>
  );
}
