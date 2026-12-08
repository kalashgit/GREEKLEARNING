import { useEffect, useState } from 'react';
import type { DrillItem } from '../data/drills';
import type { CardStat } from '../lib/progress';
import { FOCUS } from '../lib/ui';
import { PhotoPanel } from './PhotoPanel';
import { SpeakButton } from './SpeakButton';
import { StatusBadge } from './StatusBadge';
import { Tokens } from './Tokens';
import { Legend } from './Legend';

interface Props {
  deck: DrillItem[];
  photos: Record<string, string>;
  stats: Record<string, CardStat>;
  onAddPhoto: (id: string, f: File) => void;
  onRemovePhoto: (id: string) => void;
}

// Free browsing: no scoring, nothing is saved.
export function FlashPhrases({ deck, photos, stats, onAddPhoto, onRemovePhoto }: Props) {
  const [idx, setIdx] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const item = deck[Math.min(idx, deck.length - 1)];

  const go = (step: number) => { setIdx(i => (i + step + deck.length) % deck.length); setReveal(false); setActive(null); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === ' ') { e.preventDefault(); setReveal(r => !r); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <PhotoPanel item={item} photo={photos[item.id]} onAdd={f => onAddPhoto(item.id, f)} onRemove={() => onRemovePhoto(item.id)} />
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between text-sm text-ink/55 dark:text-white/55">
          <span>{Math.min(idx, deck.length - 1) + 1} / {deck.length}</span>
          <StatusBadge stat={stats[item.id]} />
        </div>
        <p className="text-3xl font-bold leading-tight sm:text-4xl [text-wrap:balance]" lang="el">{item.greek}</p>
        <div><SpeakButton text={item.greek} /></div>
        {reveal ? (
          <>
            <p className="text-lg font-semibold">{item.english}</p>
            <Tokens item={item} active={active} onPick={setActive} />
            <p className="rounded-lg border-l-4 border-gold bg-gold/15 px-4 py-3 text-[15px] font-medium">{item.formNote}</p>
            <Legend />
          </>
        ) : (
          <button onClick={() => setReveal(true)}
            className={`min-h-[52px] rounded-xl border-2 border-dashed border-ink/25 text-base font-semibold text-ink/70 hover:border-ink/50 dark:border-white/25 dark:text-white/70 ${FOCUS}`}>
            Show translation and words
          </button>
        )}
        <div className="mt-auto flex gap-3 pt-2">
          <button onClick={() => go(-1)} aria-label="Previous card" className={`min-h-[52px] flex-1 rounded-xl bg-ink/10 text-lg font-bold dark:bg-white/10 ${FOCUS}`}>←</button>
          <button onClick={() => go(1)} aria-label="Next card" className={`min-h-[52px] flex-[2] rounded-xl bg-ink text-lg font-bold text-white dark:bg-white dark:text-ink ${FOCUS}`}>Next →</button>
        </div>
      </section>
    </div>
  );
}
