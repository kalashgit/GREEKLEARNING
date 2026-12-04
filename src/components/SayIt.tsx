import { useEffect, useRef, useState } from 'react';
import type { DrillItem } from '../data/drills';
import { checkAnswer, type CheckResult } from '../lib/answerCheck';
import { FOCUS } from '../lib/ui';

/* ---------- Say it: type or speak the Greek ---------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SpeechRec: any = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;

export function SayIt({ item, onResult, result, revealed, onReveal }: { item: DrillItem; onResult: (r: CheckResult) => void; result: CheckResult | null; revealed: boolean; onReveal: () => void }) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [micMsg, setMicMsg] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);

  useEffect(() => { setText(''); setMicMsg(''); recRef.current?.abort?.(); setListening(false); }, [item.id]);

  const check = (val = text) => { if (val.trim()) onResult(checkAnswer(item.tokens, val)); };

  const listen = () => {
    if (!SpeechRec) { setMicMsg('Speech input isn’t supported in this browser. Type instead, or say it aloud and tap Reveal.'); return; }
    if (listening) { recRef.current?.stop(); return; }
    try {
      const r = new SpeechRec();
      r.lang = 'el-GR'; r.interimResults = true; r.maxAlternatives = 1;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onresult = (e: any) => {
        const said = Array.from(e.results).map((x: any) => x[0].transcript).join(' ');
        setText(said);
        if (e.results[e.results.length - 1].isFinal) check(said);
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onerror = (e: any) => setMicMsg(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'Mic is blocked here. Type instead, or open the deployed app to speak.' : `Mic error: ${e.error}`);
      r.onend = () => setListening(false);
      recRef.current = r; r.start(); setListening(true); setMicMsg('');
    } catch { setMicMsg('Mic is blocked here. Type instead, or open the deployed app to speak.'); }
  };

  const done = !!result || revealed;
  return (
    <div className="flex flex-col gap-3">
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); check(); }}>
        <input value={text} onChange={e => setText(e.target.value)} lang="el" autoComplete="off" autoCapitalize="sentences" spellCheck={false}
          placeholder="Γράψε την πρόταση…" disabled={done}
          className={`min-h-[52px] w-full rounded-xl border-2 border-ink/15 bg-transparent px-4 text-lg font-semibold placeholder:font-normal placeholder:text-ink/35 dark:border-white/20 dark:placeholder:text-white/35 ${FOCUS}`} />
        <button type="button" onClick={listen} disabled={done} aria-label={listening ? 'Stop listening' : 'Speak the sentence'}
          className={`grid min-h-[52px] min-w-[52px] place-items-center rounded-xl ${listening ? 'animate-pulse bg-belt text-white' : 'bg-ink/10 dark:bg-white/10'} ${FOCUS}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
      </form>
      {micMsg && <p className="text-sm text-belt">{micMsg}</p>}
      {!done && (
        <div className="flex gap-2">
          <button onClick={() => check()} className={`min-h-[48px] flex-1 rounded-xl bg-mat font-semibold text-white ${FOCUS}`}>Check</button>
          <button onClick={onReveal} className={`min-h-[48px] flex-1 rounded-xl border-2 border-ink/15 font-semibold dark:border-white/20 ${FOCUS}`}>Reveal</button>
        </div>
      )}
      {result && (
        <p className={`text-[15px] font-semibold ${result.pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-belt'}`}>
          {result.pass
            ? (result.accentSlips.some(Boolean) ? 'Right words. Watch the gold ones: accent differs.' : 'Σωστό. Every word right.')
            : `${result.hits.filter(Boolean).length}/${result.hits.length} words${result.extra ? ` · ${result.extra} extra` : ''}. Red = missing.`}
        </p>
      )}
    </div>
  );
}
