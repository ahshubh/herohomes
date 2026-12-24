import {useEffect, useRef} from 'react';
import {amenities} from '../content';
import {clamp, range} from '../lib/math';
import {scrollToY, useScene} from '../lib/scroll';

/**
 * A ring of concave screens. On wide displays the section pins and the ring
 * turns with the scroll (or the arrows); the amenity's name crosses the screens
 * faster than they move, which is what gives the depth. On phones, and with
 * reduced motion, the same screens are an ordinary swipeable row.
 */
const LAST = amenities.length - 1;
const START = 0.05;
const END = 0.95;

export function Amenities() {
  const cards = useRef<HTMLLIElement[]>([]);
  const names = useRef<HTMLHeadingElement[]>([]);
  const shades = useRef<HTMLDivElement[]>([]);
  const pictures = useRef<HTMLElement[]>([]);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const current = useRef(0);

  const clear = () => {
    [...cards.current, ...names.current, ...shades.current, ...pictures.current].forEach((n) => n.removeAttribute('style'));
  };

  const root = useScene<HTMLElement>('pin', (p, {w, wide}) => {
    if (!wide) return clear();
    // Ease within each step so every screen rests a moment when it is centred.
    const raw = range(p, START, END) * LAST;
    const f = raw - Math.floor(raw);
    const pos = Math.floor(raw) + f * f * (3 - 2 * f);
    current.current = Math.round(raw);
    count.current!.textContent = String(current.current + 1);
    bar.current!.style.transform = `scaleX(${raw / LAST})`;
    cards.current.forEach((card, i) => {
      const d = i - pos;
      const a = Math.abs(d);
      card.style.visibility = a > 2.2 ? 'hidden' : 'visible';
      if (a > 2.2) return;
      card.style.transform = `translate(-50%, -50%) translate3d(${d * w * 0.56}px, 0, ${a * 130}px) rotateY(${-d * 34}deg)`;
      card.style.zIndex = String(10 - Math.round(a * 2));
      shades.current[i].style.opacity = String(clamp(a * 0.75, 0.18, 0.75));
      pictures.current[i].style.transform = `translate3d(${-d * 7}%, 0, 0) scale(1.16)`;
      const n = names.current[i].style;
      n.transform = `translate3d(${d * w * 0.34}px, 0, 90px)`;
      n.opacity = String(1 - range(a, 0.18, 0.55));
    });
  });

  // Leaving the wide layout must also drop styles when the section is off screen.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => !mq.matches && clear();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const go = (d: number) => {
    const s = root.current!;
    const i = clamp(current.current + d, 0, LAST);
    const p = START + (i / LAST) * (END - START);
    scrollToY(s.offsetTop + p * (s.offsetHeight - window.innerHeight));
  };

  return (
    <section id="amenities" ref={root} data-tone="dark" aria-labelledby="amenities-title" className="relative bg-ink lg:motion-safe:h-[430svh]">
      {/* The one concave shape every screen is cut to. */}
      <svg aria-hidden="true" className="absolute size-0">
        <clipPath id="concave" clipPathUnits="objectBoundingBox">
          <path d="M0 0Q.5 .115 1 0V1Q.5 .885 0 1Z" />
        </clipPath>
      </svg>
      <div className="relative overflow-hidden py-24 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-safe:py-0">
        <div className="gutter z-20 flex flex-col gap-3 lg:motion-safe:absolute lg:motion-safe:inset-x-0 lg:motion-safe:top-[5svh] lg:flex-row lg:items-baseline lg:justify-between">
          <h2 id="amenities-title" className="text-[clamp(1.75rem,2vw,2.25rem)] leading-tight tracking-[-0.02em]">
            Amenities
          </h2>
          <p className="text-sm text-mist">Images show the type of amenity. They are illustrative.</p>
        </div>

        <div tabIndex={0} role="region" aria-label="Amenities" className="reel mt-8 snap-x snap-mandatory scroll-px-5 overflow-x-auto lg:motion-safe:absolute lg:motion-safe:inset-0 lg:motion-safe:mt-0 lg:motion-safe:overflow-visible lg:motion-safe:[perspective:1500px]">
          <ul className="gutter flex w-max gap-5 lg:motion-safe:absolute lg:motion-safe:inset-0 lg:motion-safe:block lg:motion-safe:w-auto lg:motion-safe:p-0 lg:motion-safe:[transform-style:preserve-3d]">
            {amenities.map((a, i) => (
              <li
                key={a.name}
                ref={(n) => {
                  if (n) cards.current[i] = n;
                }}
                className="relative w-[82vw] max-w-[34rem] short:max-w-[24rem] snap-center lg:motion-safe:absolute lg:motion-safe:top-[51%] lg:motion-safe:left-1/2 lg:motion-safe:w-[min(56vw,100svh)] lg:motion-safe:max-w-none lg:motion-safe:[transform-style:preserve-3d]"
              >
                <div className="relative aspect-[7/5] overflow-hidden bg-night [clip-path:url(#concave)]">
                  {a.image === 'wi-fi' ? (
                    <div
                      ref={(n) => {
                        if (n) pictures.current[i] = n;
                      }}
                      className="grid size-full place-items-center bg-lamp"
                    >
                      <img src="/images/wi-fi-480.webp" alt="" width={480} height={320} loading="lazy" className="w-1/4 mix-blend-multiply" />
                    </div>
                  ) : (
                    <img
                      ref={(n) => {
                        if (n) pictures.current[i] = n;
                      }}
                      src={`/images/${a.image}-960.webp`}
                      srcSet={`/images/${a.image}-480.webp 480w, /images/${a.image}-960.webp 960w`}
                      sizes="(min-width: 1024px) 56vw, 82vw"
                      width={960}
                      height={686}
                      loading="lazy"
                      alt={a.alt}
                      className="size-full object-cover"
                    />
                  )}
                  <div
                    ref={(n) => {
                      if (n) shades.current[i] = n;
                    }}
                    className="absolute inset-0 bg-ink opacity-0"
                  />
                </div>
                <h3
                  ref={(n) => {
                    if (n) names.current[i] = n;
                  }}
                  className="wide mt-4 text-3xl font-[350] tracking-[-0.03em] whitespace-nowrap lg:motion-safe:pointer-events-none lg:motion-safe:absolute lg:motion-safe:top-[42%] lg:motion-safe:-left-[9%] lg:motion-safe:mt-0 lg:motion-safe:text-[min(8vw,14svh)] lg:motion-safe:leading-none lg:motion-safe:[text-shadow:0_2px_40px_rgb(12_16_24/0.55)]"
                >
                  {a.name}
                </h3>
              </li>
            ))}
          </ul>
        </div>

        <div className="gutter absolute inset-x-0 bottom-[5svh] z-20 hidden items-center justify-between lg:motion-safe:flex">
          <p aria-hidden="true" className="flex items-center gap-4 tabular-nums">
            <span ref={count}>1</span>
            <span className="relative h-px w-40 bg-white/25">
              <span ref={bar} className="absolute inset-0 origin-left bg-lamp" style={{transform: 'scaleX(0)'}} />
            </span>
            <span className="text-mist">{amenities.length}</span>
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} className="btn min-h-12 border border-white/40 px-5 py-2 hover:bg-white hover:text-night">
              Previous
            </button>
            <button type="button" onClick={() => go(1)} className="btn min-h-12 border border-white/40 px-5 py-2 hover:bg-white hover:text-night">
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
