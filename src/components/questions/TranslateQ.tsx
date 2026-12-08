import { useState } from 'react';
import type { DrillItem } from '../../data/drills';
import { conceptLabel, gradeEnglish, type Grade } from '../../lib/translate';
import { FOCUS } from '../../lib/ui';
import { NextBar, type QuizApi } from '../QuizShell';
import { PhotoPanel } from '../PhotoPanel';
import { SpeakButton } from '../SpeakButton';
import { Tokens } from '../Tokens';

interface Props { item: DrillItem; photo?: string; onAddPhoto: (f: File) => void; onRemovePhoto: () => void; api: QuizApi }

const BANNER = {
  right: ['Right', 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'],
  close: ['Close', 'bg-gold/25 text-ink dark:text-white'],
  miss: ['Missed', 'bg-belt/15 text-belt'],
} as const;

export function TranslateQ({ item, photo, onAddPhoto, onRemovePhoto, api }: Props) {
  const [text, setText] = useState('');
  const [grade, setGrade] = useState<Grade | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [overridden, setOverridden] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const answered = api.pending !== null;

  const check = () => {
    if (answered || !text.trim()) return;
    const g = gradeEnglish(item.keys, text, item.own);
    setGrade(g); api.answer(g.verdict);
  };
  const giveUp = () => { if (answered) return; setGaveUp(true); api.answer('miss'); };
  const override = () => { setOverridden(true); api.answer('right'); };

  const shown = api.pending ?? 'miss';
  const [bannerText, bannerCls] = BANNER[shown];

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <PhotoPanel item={item} photo={photo} hideHint onAdd={onAddPhoto} onRemove={onRemovePhoto} />
      <div className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-ink/60 dark:text-white/60">Translate to English</p>
        <p className="text-3xl font-bold leading-tight sm:text-4xl [text-wrap:balance]" lang="el">{item.greek}</p>
        <div><SpeakButton text={item.greek} /></div>

        <form className="flex flex-col gap-3" onSubmit={e => { e.preventDefault(); check(); }}>
          <input value={text} onChange={e => setText(e.target.value)} disabled={answered} lang="en"
            autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" placeholder="Type the English…"
            className={`min-h-[52px] w-full rounded-xl border-2 border-ink/15 bg-transparent px-4 text-lg font-semibold placeholder:font-normal placeholder:text-ink/35 disabled:opacity-70 dark:border-white/20 dark:placeholder:text-white/35 ${FOCUS}`} />
          {!answered && (
            <div className="flex gap-2">
              <button type="submit" className={`min-h-[48px] flex-1 rounded-xl bg-mat font-semibold text-white ${FOCUS}`}>Check</button>
              <button type="button" onClick={giveUp} className={`min-h-[48px] flex-1 rounded-xl border-2 border-ink/15 font-semibold dark:border-white/20 ${FOCUS}`}>I don’t know</button>
            </div>
          )}
        </form>

        {answered && (
          <>
            <div className={`rounded-xl px-4 py-3 ${BANNER[shown][1]}`} aria-live="polite">
              <p className="text-lg font-extrabold">{overridden ? 'Counted as right' : gaveUp ? 'Skipped' : bannerText}</p>
              <p className="mt-0.5 text-[15px]">Answer: <span className="font-semibold">{item.english}</span></p>
            </div>
            {grade && (
              <div className="flex flex-wrap gap-2" aria-label="Key ideas">
                {item.keys.map((g, i) => (
                  <span key={i} className={`rounded-lg px-2.5 py-1 text-sm font-semibold ${grade.matched[i] ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-belt/15 text-belt'}`}>
                    {grade.matched[i] ? '✓' : '✗'} {conceptLabel(g)}
                  </span>
                ))}
              </div>
            )}
            {grade?.ownerSwap && (
              <p className="rounded-lg border-l-4 border-gold bg-gold/15 px-4 py-3 text-[15px] font-medium">All the words are there, but check who owns what: μου = my, του = his.</p>
            )}
            <Tokens item={item} active={active} onPick={setActive} />
            <p className="rounded-lg border-l-4 border-gold bg-gold/15 px-4 py-3 text-[15px] font-medium">{item.formNote}</p>
            {api.pending !== 'right' && !overridden && (
              <button onClick={override} className={`min-h-[44px] rounded-xl border-2 border-ink/15 text-sm font-semibold dark:border-white/20 ${FOCUS}`}>
                My answer was right (synonym)
              </button>
            )}
            <NextBar api={api} />
          </>
        )}
      </div>
    </div>
  );
}
