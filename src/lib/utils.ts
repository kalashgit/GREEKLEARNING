// localStorage wrapper that never throws (private mode, blocked storage)
export const store = {
  get(k: string, f: string) { try { return localStorage.getItem(k) ?? f; } catch { return f; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* storage off */ } },
};
