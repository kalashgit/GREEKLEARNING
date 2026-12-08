import type { DrillItem } from '../data/drills';
import { vocabLabel, type VocabItem } from '../data/vocab';

// Meaning, forms, note, and an example sentence for one word.
export function VocabDetail({ item, drill }: { item: VocabItem; drill?: DrillItem }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-ink/5 p-4 text-[15px] dark:bg-white/5">
      <p><span className="text-xl font-extrabold" lang="el">{vocabLabel(item)}</span> <span className="text-ink/70 dark:text-white/70">= {item.english}</span></p>
      {item.kind === 'noun' && item.plural && (
        <p><span className="font-semibold">Plural:</span> <span lang="el">{item.plural}</span> <span className="text-ink/55 dark:text-white/55">({item.article === 'ο' ? 'masculine' : item.article === 'η' ? 'feminine' : 'neuter'})</span></p>
      )}
      {item.kind === 'verb' && item.command && (
        <p><span className="font-semibold">Coach says:</span> <span lang="el">{item.command}!</span></p>
      )}
      {item.note && <p className="text-ink/70 dark:text-white/70">{item.note}</p>}
      {drill && (
        <p className="border-t border-ink/10 pt-2 dark:border-white/10">
          <span lang="el" className="font-semibold">{drill.greek}</span><br />
          <span className="text-ink/65 dark:text-white/65">{drill.english}</span>
        </p>
      )}
    </div>
  );
}
