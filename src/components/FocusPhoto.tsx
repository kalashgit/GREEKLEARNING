// A photo shown whole, with an optional pointer ring on the thing being named.
export function FocusPhoto({ photo, alt, focus }: { photo: string; alt: string; focus?: [number, number] }) {
  const src = `photos/${photo}.jpg`;
  return (
    <div className="relative grid min-h-[220px] w-full place-items-center overflow-hidden rounded-2xl bg-ink p-0 shadow-xl">
      <img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl" />
      <div className="relative w-fit max-w-full">
        <img src={src} alt={alt} className="block max-h-[46vh] w-auto max-w-full md:max-h-[420px]" />
        {focus && (
          <span aria-hidden="true" className="pointer-events-none absolute grid aspect-square w-[13%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-belt shadow-[0_0_0_3px_rgba(255,255,255,.9)]"
            style={{ left: `${focus[0]}%`, top: `${focus[1]}%` }}>
            <span className="h-2 w-2 rounded-full bg-belt" />
          </span>
        )}
      </div>
    </div>
  );
}
