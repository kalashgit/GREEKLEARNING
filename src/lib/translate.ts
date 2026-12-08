import type { Result } from './progress';

// Grade a typed English translation against concept groups.
// Each group is a list of acceptable synonyms; a group matches if any synonym appears
// at the start of a word (so "legs" matches "leg", "pulling" matches "pull").
export interface Grade {
  /** True when every word is there but "my"/"his" is attached to the wrong noun. */
  ownerSwap: boolean;
  matched: boolean[];
  hit: number;
  total: number;
  verdict: Result;
}

const norm = (s: string) =>
  s.toLocaleLowerCase('en').replace(/[’‘]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function gradeEnglish(keys: string[][], answer: string, own?: [('my' | 'his'), string[]][]): Grade {
  const a = ' ' + norm(answer);
  const matched = keys.map(group => group.some(t => new RegExp('\\s' + esc(t)).test(a)));
  const hit = matched.filter(Boolean).length;
  const total = keys.length;
  const words = norm(answer).split(' ').filter(Boolean).length;
  let verdict: Result = 'miss';
  if (words >= 1) {
    if (hit === total) verdict = 'right';
    else if (total >= 3 && hit / total >= 0.6) verdict = 'close';
  }
  // my/his must sit within 3 words before the noun they belong to (μου = my, του = his)
  let ownerSwap = false;
  if (own && verdict === 'right') {
    const ws = norm(answer).split(' ');
    const at = (pred: (w: string) => boolean) => ws.flatMap((w, i) => (pred(w) ? [i] : []));
    ownerSwap = own.some(([poss, nouns]) => {
      const ps = at(w => w === poss);
      const ns = at(w => nouns.some(n => w.startsWith(n)));
      return !ps.some(i => ns.some(j => j > i && j - i <= 3));
    });
    if (ownerSwap) verdict = 'close';
  }
  return { ownerSwap, matched, hit, total, verdict };
}

// Label for a concept group in feedback chips (first synonym)
export const conceptLabel = (group: string[]) => group[0];
