import { useEffect, useRef, useState } from 'react';
import type { DrillItem } from '../data/drills';
import { checkAnswer, type CheckResult } from '../lib/answerCheck';
import { FOCUS } from '../lib/ui';

/* ---------- Say it: type or speak the Greek ---------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SpeechRec: any = typeof window !== 'undefined' ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;

// True when launched from the iPhone/Android home screen (speech recognition is unreliable there)
const STANDALONE = typeof window !== 'undefined' && (
  (navigator as unknown as { standalone?: boolean }).standalone === true ||
  window.matchMedia('(display-mode: standalone)').matches
);

const KEYBOARD_TIP = 'Tip: tap the mic on your keyboard to dictate. Add the Greek keyboard in Settings › General › Keyboards, and turn on Dictation.';

export function SayIt({ item, onResult, result, revealed, onReveal }: { item: DrillItem; onResult: (r: CheckResult) => void; result: CheckResult | null; revealed: boolean; onReveal: () => void }) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [micMsg, setMicMsg] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setText(''); setMicMsg(''); recRef.current?.abort?.(); setListening(false); }, [item.id]);

  const check = (val = text) => { if (val.trim()) onResult(checkAnswer(item.tokens, val)); };

  const listen = () => {
    if (!SpeechRec || STANDALONE) { setMicMsg(KEYBOARD_TIP + (STANDALONE ? ' (The in-app mic only works when opened in Safari, not from the home screen.)' : '')); inputRef.current?.focus(); return; }
    if (listening) { recRef.current?.stop(); return; }
    try {
      const r = new SpeechRec();
      r.lang = 'el-GR'; r.interimResults = true; r.maxAlternatives = 1;
      let heard = false;
      // If the browser never starts capturing audio, fall back to keyboard dictation
      const watchdog = window.setTimeout(() => {
        if (!heard) { try { r.abort(); } catch { /* ignore */ } setListening(false); setMicMsg('Mic didn’t start. ' + KEYBOARD_TIP); inputRef.current?.focus(); }
      }, 4000);
      r.onaudiostart = () => { heard = true; window.clearTimeout(watchdog); };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onresult = (e: any) => {
        heard = true; window.clearTimeout(watchdog);
        const said = Array.from(e.results).map((x: any) => x[0].transcript).join(' ');
        setText(said);
        if (e.results[e.results.length - 1].isFinal) check(said);
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onerror = (e: any) => {
        window.clearTimeout(watchdog);
        setMicMsg(e.error === 'not-allowed' || e.error === 'service-not-allowed'
          ? 'Mic blocked. Allow it for this site (Safari › aA › Website Settings) and turn on Dictation in Settings › General › Keyboard. ' + KEYBOARD_TIP
          : e.error === 'no-speech' ? 'Didn’t hear anything. Tap the mic and try again.' : `Mic error: ${e.error}. ` + KEYBOARD_TIP);
      };
      r.onend = () => { window.clearTimeout(watchdog); setListening(false); };
      recRef.current = r; r.start(); setListening(true); setMicMsg('');
    } catch { setMicMsg(KEYBOARD_TIP); }
  };

  const done = !!result || revealed;
  return (
    <div className="flex flex-col gap-3">
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); check(); }}>
        <input ref={inputRef} value={text} onChange={e => setText(e.target.value)} lang="el" autoComplete="off" autoCapitalize="sentences" spellCheck={false}
          placeholder="Γράψε την πρόταση…" disabled={done}
          className={`min-h-[52px] w-full rounded-xl border-2 border-ink/15 bg-transparent px-4 text-lg font-semibold placeholder:font-normal placeholder:text-ink/35 dark:border-white/20 dark:placeholder:text-white/35 ${FOCUS}`} />
        <button type="button" onClick={listen} disabled={done} aria-label={listening ? 'Stop listening' : 'Speak the sentence'}
          className={`grid min-h-[52px] min-w-[52px] place-items-center rounded-xl ${listening ? 'animate-pulse bg-belt text-white' : 'bg-ink/10 dark:bg-white/10'} ${FOCUS}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
      </form>
      {micMsg ? <p className="text-sm text-belt">{micMsg}</p> : !done && <p className="text-xs text-ink/50 dark:text-white/50">Dictate: tap the mic on your keyboard (Greek keyboard on).</p>}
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
