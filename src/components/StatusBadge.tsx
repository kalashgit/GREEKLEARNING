import { statusOf, type CardStat } from '../lib/progress';

const STYLE = {
  new: 'bg-ink/10 text-ink/70 dark:bg-white/10 dark:text-white/70',
  learning: 'bg-gold/30 text-ink dark:text-white',
  mastered: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
} as const;
const LABEL = { new: 'New', learning: 'Learning', mastered: 'Mastered' } as const;

export function StatusBadge({ stat }: { stat?: CardStat }) {
  const s = statusOf(stat);
  return <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${STYLE[s]}`}>{LABEL[s]}</span>;
}
