import { useEffect, useRef, useState } from 'react';
import { FOCUS } from '../lib/ui';

/* ---------- Full-screen viewer: tap photo to zoom, drag/scroll to pan ---------- */
export function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const [zoom, setZoom] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  const toggle = (e: { stopPropagation(): void; clientX: number; clientY: number; currentTarget: HTMLImageElement }) => {
    e.stopPropagation();
    const el = box.current; if (!el) return;
    if (zoom) { setZoom(false); return; }
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    setZoom(true);
    requestAnimationFrame(() => {
      el.scrollLeft = fx * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = fy * el.scrollHeight - el.clientHeight / 2;
    });
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/95" role="dialog" aria-modal="true" aria-label={alt}>
      <div ref={box} onClick={onClose} className={`h-full w-full overflow-auto ${zoom ? '' : 'grid place-items-center p-3'}`}>
        <img src={src} alt={alt} onClick={toggle}
          className={zoom ? 'max-w-none w-[250%] cursor-zoom-out md:w-[180%]' : 'max-h-full max-w-full cursor-zoom-in object-contain'} />
      </div>
      <button onClick={onClose} aria-label="Close photo"
        className={`absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-2xl font-bold text-ink ${FOCUS}`}>×</button>
      <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-sm text-white/70">{zoom ? 'Drag to look around · tap to zoom out' : 'Tap the photo to zoom in'}</p>
    </div>
  );
}
