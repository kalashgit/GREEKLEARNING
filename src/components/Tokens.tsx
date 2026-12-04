import type { DrillItem } from '../data/drills';
import type { CheckResult } from '../lib/answerCheck';
import { lookup, ROLE_LABEL, ROLE_STYLE } from '../lib/lexicon';
import { FOCUS } from '../lib/ui';

/* ---------- Word chips + inspector ---------- */
export function Tokens({ item, active, onPick, marks }: { item: DrillItem; active: number | null; onPick: (i: number | null) => void; marks?: CheckResult | null }) {
  const info = active !== null ? lookup(item.tokens[active], item.tokenRoles) : null;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="list">
        {item.tokens.map((t, i) => {
          const { role } = lookup(t, item.tokenRoles);
          const on = active === i;
          const mark = marks ? (marks.hits[i] ? (marks.accentSlips[i] ? 'ring-2 ring-offset-2 ring-gold' : 'ring-2 ring-offset-2 ring-emerald-500') : 'ring-2 ring-offset-2 ring-belt line-through decoration-2') : '';
          return (
            <button key={i} role="listitem" onClick={() => onPick(on ? null : i)}
              className={`min-h-[44px] rounded-lg border-2 px-3 text-lg font-semibold transition ring-offset-paper dark:ring-offset-night ${FOCUS} ${ROLE_STYLE[role]} ${mark} ${active !== null && !on ? 'opacity-45' : ''} ${on ? 'scale-105 shadow-lg' : ''}`}>
              {t}
            </button>
          );
        })}
      </div>
      <div className="mt-3 min-h-[52px] rounded-lg bg-ink/5 px-4 py-3 text-[15px] dark:bg-white/5" aria-live="polite">
        {info ? (
          <p><span className="font-bold">{item.tokens[active!].replace(/[.,]/g, '')}</span>
            <span className="mx-2 rounded bg-ink/10 px-1.5 py-0.5 text-xs font-semibold dark:bg-white/15">{ROLE_LABEL[info.role]}</span>
            <span className="text-ink/75 dark:text-white/75">{info.note || 'No note yet.'}</span></p>
        ) : <p className="text-ink/55 dark:text-white/55">Tap a word to see its role.</p>}
      </div>
    </div>
  );
}
