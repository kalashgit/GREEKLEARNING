import { FOCUS } from '../lib/ui';

export function Seg<T extends string | number>({ value, options, onChange, label, className = '' }: {
  value: T; options: [T, string][]; onChange: (v: T) => void; label: string; className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={`flex rounded-xl bg-ink/10 p-1 dark:bg-white/10 ${className}`}>
      {options.map(([v, l]) => (
        <button key={String(v)} role="tab" aria-selected={value === v} onClick={() => onChange(v)}
          className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition ${FOCUS} ${value === v ? 'bg-white text-ink shadow' : 'text-ink/60 dark:text-white/60'}`}>{l}</button>
      ))}
    </div>
  );
}
