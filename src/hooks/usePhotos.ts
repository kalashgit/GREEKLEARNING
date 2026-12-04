import { useCallback, useEffect, useState } from 'react';

// User photos per drill, kept in this browser's IndexedDB (falls back to memory if unavailable).
const DB = 'gbjj', STORE = 'photos';

function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => res(req ? req.result : undefined);
    t.onerror = () => rej(t.error);
  });
}

// Shrink big phone photos to ~1000px JPEG so storage stays light.
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob>(r => c.toBlob(b => r(b || file), 'image/jpeg', 0.85));
  } catch { return file; }
}

export function usePhotos() {
  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      try {
        const keys = (await tx<IDBValidKey[]>('readonly', s => s.getAllKeys())) || [];
        const vals = (await tx<Blob[]>('readonly', s => s.getAll())) || [];
        const map: Record<string, string> = {};
        keys.forEach((k, i) => { map[String(k)] = URL.createObjectURL(vals[i]); });
        setPhotos(map);
      } catch { /* no IndexedDB: photos last for this visit only */ }
    })();
  }, []);

  const setPhoto = useCallback(async (id: string, file: File) => {
    const blob = await shrink(file);
    setPhotos(p => ({ ...p, [id]: URL.createObjectURL(blob) }));
    try { await tx('readwrite', s => s.put(blob, id)); } catch { /* memory only */ }
  }, []);

  const removePhoto = useCallback(async (id: string) => {
    setPhotos(p => { const n = { ...p }; delete n[id]; return n; });
    try { await tx('readwrite', s => s.delete(id)); } catch { /* ignore */ }
  }, []);

  return { photos, setPhoto, removePhoto };
}
