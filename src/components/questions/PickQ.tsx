import { useEffect, useMemo, useState } from 'react';
import type { DrillItem } from '../../data/drills';
import { shuffle } from '../../lib/progress';
import { FOCUS } from '../../lib/ui';
import { NextBar, type QuizApi } from '../QuizShell';
import { Media } from '../Media';
import { SpeakButton } from '../SpeakButton';
import { Tokens } from '../Tokens';

interface Props { item: DrillItem; all: DrillItem[]; photos: Record<string, string>; api: QuizApi }

export function PickQ({ item, all, photos, api }: Props) {
  const options = useMemo(() => shuffle([item, ...shuffle(all.filter(x => x.id !== item.id)).slice(0, 2)]), [item, all]);
  const [picked, setPicked] = useState<string | null>(null);
  const [active, setActive] = useState<number | null>(null);

  const pick = (id: string) => { if (picked) return; setPicked(id); api.answer(id === item.id ? 'right' : 'miss'); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3'].includes(e.key)) { const o = options[+e.key - 1]; if (o) pick(o.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-1">
        {options.map((o, n) => {
          const state = !picked ? '' : o.id === item.id ? 'ring-4 ring-emerald-500' : o.id === picked ? 'ring-4 ring-belt opacity-80' : 'opacity-40';
          return (
            <button key={o.id} onClick={() => pick(o.id)} disabled={!!picked} aria-label={`Picture ${n + 1}`}
              className={`relative h-40 overflow-hidden rounded-xl text-left shadow-md transition md:h-[130px] ${FOCUS} ${state}`}>
              <Media item={o} photo={photos[o.id]} compact />
              <span className="absolute left-2 top-2 grid h-7 w-7 place-items-center rounded-md bg-white text-sm font-bold text-ink">{n + 1}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-ink/60 dark:text-white/60">Which picture matches?</p>
        <p className="text-3xl font-bold leading-tight sm:text-4xl [text-wrap:balance]" lang="el">{item.greek}</p>
        <div><SpeakButton text={item.greek} /></div>
        {picked && (
          <>
            <p className={`text-lg font-extrabold ${picked === item.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-belt'}`}>
              {picked === item.id ? 'Correct' : `Not quite: it’s picture ${options.findIndex(o => o.id === item.id) + 1}`}
            </p>
            <p className="text-[15px]">“{item.english}”</p>
            <Tokens item={item} active={active} onPick={setActive} />
            <p className="rounded-lg border-l-4 border-gold bg-gold/15 px-4 py-3 text-[15px] font-medium">{item.formNote}</p>
            <NextBar api={api} />
          </>
        )}
      </div>
    </div>
  );
}
