import { useEffect, useState } from 'react';
import type { DrillItem } from '../data/drills';

/* ---------- Media: your photo → public GIF/image → drawn mat fallback ---------- */
export function Media({ item, photo, compact = false, hideHint = false }: { item: DrillItem; photo?: string; compact?: boolean; hideHint?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [item.mediaUrl]);
  const src = photo || (!failed ? item.mediaUrl : '');
  if (src) {
    // Whole photo always visible (contain), with a blurred copy filling the frame behind it.
    return (
      <div className="relative h-full w-full overflow-hidden bg-ink">
        <img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
        <img src={src} alt={item.mediaAlt} onError={() => !photo && setFailed(true)} className="relative h-full w-full object-contain" />
      </div>
    );
  }
  const verb = item.tokens[0].replace(/[.,]/g, '');
  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-mat p-4 text-white" role="img" aria-label={item.mediaAlt}>
      <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden="true">
        <defs>
          <pattern id="tatami" width="56" height="56" patternUnits="userSpaceOnUse">
            <rect width="56" height="56" fill="none" stroke="white" strokeWidth="1" />
            <path d="M0 28h56" stroke="white" strokeWidth=".5" strokeDasharray="3 5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tatami)" />
      </svg>
      <div className="absolute right-0 top-0 h-full w-6 bg-ink/80 sm:w-8" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 bg-belt" />
      </div>
      {!compact && !hideHint && <span className="relative mb-1 text-sm font-medium text-white/70">{verb}</span>}
      <span className={`relative pr-8 font-bold leading-tight ${compact ? 'text-lg' : 'text-2xl sm:text-3xl'}`}>{item.actionLabel}</span>
      {!compact && <span className="relative mt-2 text-xs text-white/60">No photo yet · tap Use my photo</span>}
    </div>
  );
}
