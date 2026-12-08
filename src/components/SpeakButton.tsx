import { FOCUS } from '../lib/ui';
import { hasGreekVoice, speak } from '../lib/speak';

export function SpeakButton({ text, label = 'Listen' }: { text: string; label?: string }) {
  if (!hasGreekVoice()) return null;
  return (
    <button type="button" onClick={() => speak(text)} aria-label={`${label}: ${text}`}
      className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-ink/10 px-3 text-sm font-semibold dark:bg-white/10 ${FOCUS}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12" />
      </svg>{label}
    </button>
  );
}
