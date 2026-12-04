// Compare a typed/spoken answer to the target sentence, word by word.
const bare = (w: string) =>
  w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('el').replace(/ς/g, 'σ').replace(/[^\p{L}]/gu, '');
const accented = (w: string) => w.toLocaleLowerCase('el').replace(/[^\p{L}\p{M}]/gu, '');

export interface CheckResult {
  hits: boolean[];       // per target token: word present (accent-insensitive)
  accentSlips: boolean[]; // per target token: right word, accent differs
  extra: number;         // answer words not matched
  pass: boolean;
}

export function checkAnswer(targetTokens: string[], answer: string): CheckResult {
  const t = targetTokens.map(bare);
  const aRaw = answer.split(/\s+/).filter(w => bare(w));
  const a = aRaw.map(bare);
  // LCS so word order matters but one slip doesn't fail everything after it
  const dp = Array.from({ length: t.length + 1 }, () => new Array(a.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--)
    for (let j = a.length - 1; j >= 0; j--)
      dp[i][j] = t[i] === a[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hits = new Array(t.length).fill(false);
  const accentSlips = new Array(t.length).fill(false);
  let i = 0, j = 0;
  while (i < t.length && j < a.length) {
    if (t[i] === a[j]) {
      hits[i] = true;
      accentSlips[i] = accented(targetTokens[i]) !== accented(aRaw[j] ?? '');
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  const matched = hits.filter(Boolean).length;
  return { hits, accentSlips, extra: a.length - matched, pass: matched === t.length && a.length === t.length };
}
