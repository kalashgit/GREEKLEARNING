import { useMemo, useState } from 'react';
import { DRILLS } from '../../data/drills';
import { vocabLabel, type VocabItem } from '../../data/vocab';
import { shuffle } from '../../lib/progress';
import { FOCUS } from '../../lib/ui';
import { NextBar, type QuizApi } from '../QuizShell';
import { FocusPhoto } from '../FocusPhoto';
import { SpeakButton } from '../SpeakButton';
import { VocabDetail } from '../VocabDetail';

// Picture (+ pointer) -> choose the Greek word
export function VocabPicQ({ item, all, api }: { item: VocabItem; all: VocabItem[]; api: QuizApi }) {
  const options = useMemo(
    () => shuffle([item, ...shuffle(all.filter(x => x.kind === item.kind && x.id !== item.id)).slice(0, 3)]),
    [item, all]);
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (id: string) => { if (picked) return; setPicked(id); api.answer(id === item.id ? 'right' : 'miss'); };
  const drill = DRILLS.find(d => d.id === item.example);

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <FocusPhoto photo={item.photo} alt={item.english} focus={item.kind === 'noun' ? item.focus : undefined} />
      <div className="flex flex-col gap-3">
        <p className="text-lg font-bold">{item.kind === 'noun' ? 'What is the circled part called in Greek?' : 'Which verb is this movement?'}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1">
          {options.map(o => {
            const state = !picked ? 'border-ink/15 dark:border-white/20'
              : o.id === item.id ? 'border-emerald-500 bg-emerald-500/15'
              : o.id === picked ? 'border-belt bg-belt/15' : 'border-ink/10 opacity-50 dark:border-white/10';
            return (
              <button key={o.id} onClick={() => pick(o.id)} disabled={!!picked} lang="el"
                className={`min-h-[56px] rounded-xl border-2 px-4 text-left text-xl font-bold transition ${FOCUS} ${state}`}>{vocabLabel(o)}</button>
            );
          })}
        </div>
        {picked && (
          <>
            <p className={`text-lg font-extrabold ${picked === item.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-belt'}`}>
              {picked === item.id ? 'Correct' : `It’s ${vocabLabel(item)}`}
            </p>
            <VocabDetail item={item} drill={drill} />
            <div><SpeakButton text={vocabLabel(item)} /></div>
            <NextBar api={api} />
          </>
        )}
      </div>
    </div>
  );
}
