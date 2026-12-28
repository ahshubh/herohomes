import {useRef} from 'react';
import {glance} from '../content';
import {easeInOut, lerp, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/**
 * Project at a glance. One crane shot: the picture is taller than its window,
 * so scrolling lowers the camera from the sky, down the towers, to the gardens.
 *
 *   0.00 – 0.70  the camera descends while the eight facts light up in turn
 *   0.74 – 1.00  the window opens to the full screen, over the pool and lawns
 *
 * Phones and small tablets get the same picture as a tall band that uncovers
 * and drifts, with the facts below it in ordinary flow.
 */
const SHAPE = 1368 / 1149;
const WINDOW = 0.52;

export function Glance() {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const facts = useRef<HTMLDivElement[]>([]);

  const root = useScene<HTMLElement>('pin', (p, {w, h, wide}) => {
    if (!wide) {
      copy.current!.removeAttribute('style');
      caption.current!.removeAttribute('style');
      facts.current.forEach((n) => (n.dataset.on = 'true'));
      return;
    }
    const open = easeInOut(range(p, 0.74, 0.97));
    const windowW = lerp(w * WINDOW, w, open);
    const left = w - windowW;
    const imgW = Math.max(windowW, (h * 1.3) / SHAPE);
    const spare = imgW * SHAPE - h;
    // Ends on the pool rather than the treetops at the very bottom.
    const y = -spare * lerp(lerp(0.02, 1, easeInOut(range(p, 0, 0.7))), 0.78, open);
    frame.current!.style.clipPath = `inset(0 0 0 ${left}px)`;
    image.current!.style.transform = `translate3d(${left + (windowW - imgW) / 2}px, ${y}px, 0) scale(${imgW / w})`;

    const gone = range(p, 0.73, 0.82);
    copy.current!.style.opacity = String(1 - gone);
    copy.current!.style.transform = `translate3d(${-gone * 6}vw, 0, 0)`;
    facts.current.forEach((n, i) => (n.dataset.on = String(p >= 0.03 + i * 0.07)));
    caption.current!.style.opacity = String(range(p, 0.9, 0.98));
  });

  const band = useScene<HTMLDivElement>('travel', (p, {wide}) => {
    if (wide) return;
    const o = easeInOut(range(p, 0.05, 0.42));
    frame.current!.style.clipPath = `inset(${(1 - o) * 45}% ${(1 - o) * 12}%)`;
    image.current!.style.transform = `translate3d(0, ${lerp(0, -13, p)}%, 0) scale(${1.12 - 0.12 * o})`;
  });

  return (
    <section id="glance" ref={root} data-tone="dark" aria-labelledby="glance-title" className="relative bg-ink lg:motion-safe:h-[400svh]">
      <div className="relative overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-reduce:grid lg:motion-reduce:grid-cols-2">
        <div ref={band} className="relative aspect-[1149/1200] max-h-[92svh] w-full overflow-hidden lg:order-2 lg:motion-reduce:aspect-auto lg:motion-reduce:max-h-none lg:motion-safe:absolute lg:motion-safe:inset-0 lg:motion-safe:aspect-auto lg:motion-safe:max-h-none">
          <div ref={frame} className="absolute inset-0 overflow-hidden lg:motion-safe:[clip-path:inset(0_0_0_48%)]">
            <img
              ref={image}
              src="/images/aerial-full.webp"
              srcSet="/images/aerial-768.webp 768w, /images/aerial-full.webp 1149w"
              sizes="100vw"
              width={1149}
              height={1368}
              loading="lazy"
              alt="Illustration for Hero Homes DMIC, Greater Noida: four residential towers around a lit clubhouse, swimming pools, courts and gardens at sunset"
              className="h-auto w-full short:h-full short:object-cover short:object-[50%_52%] origin-top max-lg:origin-center lg:motion-reduce:h-full lg:motion-reduce:object-cover lg:motion-safe:origin-top-left"
            />
            <div ref={caption} className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/90 to-transparent pt-40 lg:motion-safe:opacity-0">
              <div className="gutter flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-8 lg:pb-12">
                <p className="wide hidden max-w-[14ch] text-title leading-none font-[350] lg:motion-safe:block">More open space, for everyday life</p>
                <p className="text-sm text-white/85 lg:pr-20">Illustrative image, not a photograph.</p>
              </div>
            </div>
          </div>
        </div>

        <div ref={copy} className="gutter relative flex flex-col justify-center pt-14 pb-24 lg:pr-0 lg:motion-safe:h-full lg:motion-safe:w-[46vw] lg:motion-safe:pt-20 lg:motion-safe:pb-10">
          <h2 id="glance-title" className="wide text-[clamp(2.1rem,3.5vw,4.25rem)] leading-none font-[350] tracking-[-0.035em]">
            Project at a glance
          </h2>
          <p className="mt-5 max-w-[42ch] text-lead text-mist">The Hero Homes project in Greater Noida: a Singapore-inspired design, with towers set among landscaped gardens.</p>
          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-7 lg:mt-[5svh] lg:gap-x-8 lg:gap-y-[3.2svh]">
            {glance.map((g, i) => (
              <div
                key={g.label}
                ref={(n) => {
                  if (n) facts.current[i] = n;
                }}
                className="flex flex-col-reverse justify-end transition-[opacity,translate] duration-700 ease-out data-[on=false]:translate-y-3 data-[on=false]:opacity-25"
              >
                <dt className="mt-1.5 max-w-[22ch] text-[0.9375rem] leading-snug text-mist">{g.label}</dt>
                <dd className="wide max-[359px]:text-[1.6rem]! text-[clamp(1.9rem,min(3.1vw,6.4svh),3.75rem)] leading-none font-[350] tracking-[-0.045em] whitespace-nowrap">
                  {g.value.startsWith('₹') ? <><span className="mr-[0.06em]">₹</span>{g.value.slice(1)}</> : g.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
