import {useRef, useState} from 'react';
import {details, gallery} from '../content';
import {easeOut, range} from '../lib/math';
import {lockScroll, useScene} from '../lib/scroll';

type Detail = (typeof details)[number];

/** Each frame uncovers from its own side and climbs at its own rate; the picture lags inside it. */
const HIDDEN = {left: 'inset(0 100% 0 0)', right: 'inset(0 0 0 100%)', bottom: 'inset(100% 0 0 0)', top: 'inset(0 0 100% 0)'};

function Frame({d, onOpen}: {d: Detail; onOpen: () => void}) {
  const mask = useRef<HTMLSpanElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const inner = useRef<HTMLButtonElement>(null);
  const ref = useScene<HTMLDivElement>('travel', (p, {h, wide}) => {
    const o = easeOut(range(p, 0.06, 0.38)) * 100;
    mask.current!.style.clipPath = HIDDEN[d.from].replace('100%', `${100 - o}%`);
    img.current!.style.transform = `translate3d(0, ${(p - 0.5) * 12}%, 0) scale(1.14)`;
    inner.current!.style.transform = wide ? `translate3d(0, ${(0.5 - p) * d.drift * h}px, 0)` : '';
  });
  return (
    <div ref={ref} className={`${d.place} short:col-span-3 short:col-start-auto short:self-end`}>
      <button ref={inner} type="button" onClick={onOpen} className="group block w-full text-left" aria-label={`${d.caption}. View the full image`}>
        <span ref={mask} className={`block overflow-hidden ${d.ratio}`}>
          <img ref={img} src={`/images/d-${d.image}.webp`} alt="" width={d.w} height={d.h} loading="lazy" className="size-full object-cover" />
        </span>
        <span className="mt-3 flex justify-between gap-4">
          <span>{d.caption}</span>
          <span className="whitespace-nowrap text-ash underline-offset-4 group-hover:underline group-focus-visible:underline">Full image</span>
        </span>
      </button>
    </div>
  );
}

export function Details() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const shot = gallery[i];
  const step = () => setI((v) => (v + 1) % gallery.length);

  return (
    <section id="gallery" data-tone="light" aria-labelledby="gallery-title" className="bg-stone pb-32 text-night lg:pb-56">
      <div className="gutter grid grid-cols-6 gap-x-5 gap-y-12 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-20">
        <div className="col-span-6 lg:col-span-5 lg:self-end">
          <h2 id="gallery-title" className="wide text-title font-[350]">
            Stay for the details
          </h2>
          <p className="mt-5 max-w-[36ch] text-ash">Close views from the two project images. All are illustrative, not photographs.</p>
        </div>
        {details.map((d) => (
          <Frame
            key={d.image}
            d={d}
            onOpen={() => {
              setI(d.full);
              dialog.current!.showModal();
              lockScroll(true);
            }}
          />
        ))}
      </div>

      <dialog
        ref={dialog}
        aria-label="Image viewer"
        data-lenis-prevent
        onClose={() => lockScroll(false)}
        onClick={(e) => e.target === e.currentTarget && dialog.current!.close()}
        onKeyDown={(e) => (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && step()}
        className="m-auto w-full max-w-[min(96vw,150svh)] bg-transparent text-white backdrop:bg-night/95"
      >
        <img src={`/images/${shot.image}-full.webp`} alt={shot.alt} width={shot.w} height={shot.h} loading="lazy" className="h-auto w-full" />
        <div className="flex items-center justify-between gap-4 pt-3">
          <p>
            {shot.caption} <span className="text-white/80">(illustrative)</span>
          </p>
          <div className="flex">
            <button type="button" onClick={step} className="min-h-11 px-3 font-semibold">
              Next
            </button>
            <button type="button" onClick={() => dialog.current!.close()} className="min-h-11 px-3 font-semibold">
              Close
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
