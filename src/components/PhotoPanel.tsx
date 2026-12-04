import { useRef, useState } from 'react';
import type { DrillItem } from '../data/drills';
import { FOCUS } from '../lib/ui';
import { Media } from './Media';
import { Lightbox } from './Lightbox';

export function PhotoPanel({ item, photo, onAdd, onRemove, hideHint }: { item: DrillItem; photo?: string; onAdd: (f: File) => void; onRemove: () => void; hideHint?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const src = photo || item.mediaUrl;
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-xl md:aspect-auto md:min-h-[380px]">
      <button onClick={() => setOpen(true)} aria-label="Open photo full screen" className={`block h-full w-full cursor-zoom-in ${FOCUS}`}>
        <Media item={item} photo={photo} hideHint={hideHint} />
      </button>
      <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">Tap to zoom</span>
      {open && <Lightbox src={src} alt={item.mediaAlt} onClose={() => setOpen(false)} />}
      <div className="absolute bottom-3 right-10 flex gap-2 sm:right-12">
        {photo && (
          <button onClick={onRemove} className={`min-h-[40px] rounded-lg bg-black/55 px-3 text-sm font-semibold text-white backdrop-blur ${FOCUS}`}>Reset</button>
        )}
        <button onClick={() => ref.current?.click()} className={`min-h-[40px] rounded-lg bg-white/90 px-3 text-sm font-semibold text-ink backdrop-blur ${FOCUS}`}>
          {photo ? 'Change photo' : 'Use my photo'}
        </button>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) onAdd(f); e.target.value = ''; }} />
    </div>
  );
}
