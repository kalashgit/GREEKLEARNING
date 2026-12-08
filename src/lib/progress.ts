// Spaced-repetition progress, saved in this browser (localStorage).
// Each card sits in a Leitner "box". Right answers move it up and push its next review
// further away; misses drop it back. Boxes >= MASTERED_BOX count as mastered.

export type Result = 'right' | 'close' | 'miss';
export type Status = 'new' | 'learning' | 'mastered';
export type SessionType = 'smart' | 'weak' | 'all';

export interface CardStat {
  box: number; seen: number; right: number; close: number; miss: number;
  last: number; due: number;
}
export interface SessionLog {
  t: number; deck: 'phrases' | 'vocab'; mode: string;
  n: number; right: number; close: number; miss: number; accuracy: number;
}
export interface ProgressData {
  v: 1;
  cards: Record<string, CardStat>;
  sessions: SessionLog[];
  days: string[];
}

const KEY = 'gbjj-progress-v1';
const DAY = 86400000;
/** Days until next review, by box. Box 0 = review right away. */
export const INTERVALS = [0, 0.04, 0.5, 2, 5, 14];
export const MASTERED_BOX = 3;
export const LEARNING_SLOTS = 10; // new cards unlock while fewer than this are still being learned

export const credit = (r: Result) => (r === 'right' ? 1 : r === 'close' ? 0.5 : 0);

export const emptyProgress = (): ProgressData => ({ v: 1, cards: {}, sessions: [], days: [] });

export function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw) as ProgressData;
    if (p && p.v === 1 && p.cards && Array.isArray(p.sessions) && Array.isArray(p.days)) return p;
  } catch { /* corrupt or blocked: start fresh */ }
  return emptyProgress();
}
export function saveProgress(p: ProgressData) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage off */ }
}

export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const blank = (): CardStat => ({ box: 0, seen: 0, right: 0, close: 0, miss: 0, last: 0, due: 0 });

export function applyResult(p: ProgressData, id: string, r: Result, now = Date.now()): ProgressData {
  const s = { ...(p.cards[id] ?? blank()) };
  const wasDue = s.seen === 0 || s.due <= now;
  s.seen += 1; s[r] += 1; s.last = now;
  if (wasDue) {
    if (r === 'right') s.box = Math.min(INTERVALS.length - 1, s.box + 1);
    else if (r === 'miss') s.box = s.box >= MASTERED_BOX ? 1 : 0;
    s.due = now + INTERVALS[s.box] * DAY;
  } else if (r === 'miss') {
    s.box = s.box >= MASTERED_BOX ? 1 : 0; // early practice can still demote
    s.due = now + INTERVALS[s.box] * DAY;
  }
  const today = dayKey(now);
  return {
    ...p,
    cards: { ...p.cards, [id]: s },
    days: p.days.includes(today) ? p.days : [...p.days, today].slice(-400),
  };
}

export function logSession(p: ProgressData, log: SessionLog): ProgressData {
  return { ...p, sessions: [...p.sessions, log].slice(-60) };
}

export const statusOf = (s?: CardStat): Status =>
  !s || s.seen === 0 ? 'new' : s.box >= MASTERED_BOX ? 'mastered' : 'learning';

export const isDue = (s: CardStat | undefined, now = Date.now()) => !!s && s.seen > 0 && s.due <= now;

export function counts(ids: string[], p: ProgressData, now = Date.now()) {
  let nw = 0, learning = 0, mastered = 0, due = 0;
  for (const id of ids) {
    const s = p.cards[id]; const st = statusOf(s);
    if (st === 'new') nw++; else if (st === 'learning') learning++; else mastered++;
    if (isDue(s, now)) due++;
  }
  return { total: ids.length, new: nw, learning, mastered, due };
}

/** 0–100: how far this set is toward mastery. */
export function masteryPct(ids: string[], p: ProgressData) {
  if (!ids.length) return 0;
  const sum = ids.reduce((a, id) => a + Math.min(p.cards[id]?.box ?? 0, MASTERED_BOX) / MASTERED_BOX, 0);
  return Math.round((sum / ids.length) * 100);
}

export function accuracyOf(ids: string[], p: ProgressData) {
  let tries = 0, cr = 0;
  for (const id of ids) { const s = p.cards[id]; if (!s) continue; tries += s.seen; cr += s.right + s.close * 0.5; }
  return tries ? Math.round((cr / tries) * 100) : null;
}

export function streak(p: ProgressData, now = Date.now()) {
  const set = new Set(p.days);
  let n = 0; let t = now;
  if (!set.has(dayKey(t))) t -= DAY; // today not played yet: streak still alive from yesterday
  while (set.has(dayKey(t))) { n++; t -= DAY; }
  return n;
}

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

export interface Queue { ids: string[]; due: number; fresh: number; extra: number; locked: number }

/** Build a practice queue. Smart = due cards first, then newly unlocked ones, then easiest-to-forget extras. */
export function buildQueue(ids: string[], p: ProgressData, type: SessionType, size: number, now = Date.now()): Queue {
  size = Math.max(1, Math.min(size, ids.length));
  if (type === 'all') return { ids: shuffle(ids).slice(0, size), due: 0, fresh: 0, extra: size, locked: 0 };

  const seen = ids.filter(id => (p.cards[id]?.seen ?? 0) > 0);
  const unseen = ids.filter(id => !(p.cards[id]?.seen ?? 0));
  const weakness = (id: string) => { const s = p.cards[id]; return s.box * 10 - s.miss * 3 + (s.right / Math.max(1, s.seen)) * 5; };
  const byWeak = (a: string[]) => a.slice().sort((x, y) => weakness(x) - weakness(y));

  if (type === 'weak') {
    const picked = byWeak(seen).slice(0, size);
    return { ids: shuffle(picked), due: 0, fresh: 0, extra: picked.length, locked: unseen.length };
  }

  const learning = seen.filter(id => statusOf(p.cards[id]) === 'learning').length;
  const slots = Math.max(0, LEARNING_SLOTS - learning);
  // reviews come first, but keep up to 3 places free so new cards always get introduced
  const reserve = Math.min(3, slots, unseen.length);
  const due = seen.filter(id => p.cards[id].due <= now).sort((a, b) => p.cards[a].due - p.cards[b].due).slice(0, size - reserve);
  const fresh = shuffle(unseen).slice(0, Math.min(size - due.length, slots));
  const picked = [...due, ...fresh];
  const extra = byWeak(seen.filter(id => !picked.includes(id))).slice(0, Math.max(0, size - picked.length));
  return {
    ids: shuffle([...picked, ...extra]),
    due: due.length, fresh: fresh.length, extra: extra.length,
    locked: Math.max(0, unseen.length - slots),
  };
}
