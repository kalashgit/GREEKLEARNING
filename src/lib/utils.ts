// localStorage wrapper that never throws (private mode, blocked storage)
export const store = {
  get(k: string, f: string) { try { return localStorage.getItem(k) ?? f; } catch { return f; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* storage off */ } },
};

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
