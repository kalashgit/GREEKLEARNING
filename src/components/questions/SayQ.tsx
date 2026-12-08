import { useState } from 'react';
import type { DrillItem } from '../../data/drills';
import type { CheckResult } from '../../lib/answerCheck';
import { NextBar, type QuizApi } from '../QuizShell';
import { PhotoPanel } from '../PhotoPanel';
import { SayIt } from '../SayIt';
import { SpeakButton } from '../SpeakButton';
import { Tokens } from '../Tokens';

interface Props { item: DrillItem; photo?: string; onAddPhoto: (f: File) => void; onRemovePhoto: () => void; api: QuizApi }

export function SayQ({ item, photo, onAddPhoto, onRemovePhoto, api }: Props) {
  const [result, setResult] = useState<CheckResult | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const done = !!result || revealed;

  const onResult = (r: CheckResult) => {
    setResult(r);
    const ratio = r.hits.filter(Boolean).length / r.hits.length;
    api.answer(r.pass ? 'right' : ratio >= 0.7 ? 'close' : 'miss');
  };
  const onReveal = () => { setRevealed(true); api.answer('miss'); };

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <PhotoPanel item={item} photo={photo} hideHint onAdd={onAddPhoto} onRemove={onRemovePhoto} />
      <div className="flex flex-col gap-4">
        {!done && <p className="text-2xl font-bold leading-tight sm:text-3xl">Say what’s in the picture, in Greek.</p>}
        {done && (
          <>
            <p className="text-3xl font-bold leading-tight sm:text-4xl [text-wrap:balance]" lang="el">{item.greek}</p>
            <div className="flex flex-wrap items-center gap-3"><SpeakButton text={item.greek} /><span className="text-[15px]">“{item.english}”</span></div>
          </>
        )}
        <SayIt item={item} result={result} revealed={revealed} onResult={onResult} onReveal={onReveal} />
        {done && (
          <>
            <Tokens item={item} active={active} onPick={setActive} marks={result} />
            <p className="rounded-lg border-l-4 border-gold bg-gold/15 px-4 py-3 text-[15px] font-medium">{item.formNote}</p>
            <NextBar api={api} />
          </>
        )}
      </div>
    </div>
  );
}
