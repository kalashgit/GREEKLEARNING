import { useMemo, useState } from 'react';
import { DRILLS } from '../../data/drills';
import { vocabLabel, type VocabItem } from '../../data/vocab';
import { shuffle } from '../../lib/progress';
import { FOCUS } from '../../lib/ui';
import { NextBar, type QuizApi } from '../QuizShell';
import { FocusPhoto } from '../FocusPhoto';
import { SpeakButton } from '../SpeakButton';
import { VocabDetail } from '../VocabDetail';

// Greek word -> choose the English meaning
export function VocabWordQ({ item, all, api }: { item: VocabItem; all: VocabItem[]; api: QuizApi }) {
  const options = useMemo(() => {
    const others = shuffle(all.filter(x => x.kind === item.kind && x.id !== item.id && x.english !== item.english));
    return shuffle([item, ...others.slice(0, 3)]);
  }, [item, all]);
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (id: string) => { if (picked) return; setPicked(id); api.answer(id === item.id ? 'right' : 'miss'); };
  const drill = DRILLS.find(d => d.id === item.example);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="rounded-2xl bg-mat p-6 text-center text-white shadow-xl">
        <p className="text-sm font-semibold text-white/70">{item.kind === 'noun' ? 'Noun' : 'Verb'} · what does it mean?</p>
        <p className="mt-2 text-5xl font-extrabold" lang="el">{vocabLabel(item)}</p>
        <div className="mt-3 flex justify-center"><SpeakButton text={vocabLabel(item)} /></div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map(o => {
          const state = !picked ? 'border-ink/15 dark:border-white/20'
            : o.id === item.id ? 'border-emerald-500 bg-emerald-500/15'
            : o.id === picked ? 'border-belt bg-belt/15' : 'border-ink/10 opacity-50 dark:border-white/10';
          return (
            <button key={o.id} onClick={() => pick(o.id)} disabled={!!picked}
              className={`min-h-[56px] rounded-xl border-2 px-4 text-left text-lg font-bold transition ${FOCUS} ${state}`}>{o.english}</button>
          );
        })}
      </div>
      {picked && (
        <>
          <p className={`text-lg font-extrabold ${picked === item.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-belt'}`}>
            {picked === item.id ? 'Correct' : `It means “${item.english}”`}
          </p>
          <FocusPhoto photo={item.photo} alt={item.english} focus={item.kind === 'noun' ? item.focus : undefined} />
          <VocabDetail item={item} drill={drill} />
          <NextBar api={api} />
        </>
      )}
    </div>
  );
}
