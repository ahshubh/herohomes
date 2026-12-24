import {useRef} from 'react';
import {easeInOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/**
 * A headline split by a slit of light. The slit opens until dusk fills the
 * screen, pushing the two halves of the sentence off the top and bottom.
 */
export function Clubhouse() {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const upper = useRef<HTMLSpanElement>(null);
  const lower = useRef<HTMLSpanElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const night = useRef<HTMLDivElement>(null);

  const root = useScene<HTMLElement>('pin', (p, {wide}) => {
    const o = easeInOut(range(p, 0.04, 0.56));
    frame.current!.style.clipPath = wide
      ? `inset(${47 * (1 - o)}svh ${16 * (1 - o)}vw)`
      : `inset(${47 * (1 - o)}svh ${5 * (1 - o)}vw calc(${47 * (1 - o)}svh + (100lvh - 100svh) * ${1 - o}))`;
    image.current!.style.transform = `scale(${1.32 - 0.27 * easeInOut(range(p, 0, 0.7)) - 0.05 * range(p, 0.7, 1)})`;
    upper.current!.style.transform = `translate3d(0, ${-o * 54}svh, 0)`;
    lower.current!.style.transform = `translate3d(0, ${o * 54}svh, 0)`;
    const c = range(p, 0.6, 0.72);
    caption.current!.style.opacity = String(c * (1 - range(p, 0.88, 0.96)));
    caption.current!.style.transform = `translate3d(0, ${(1 - c) * 5}svh, 0)`;
    night.current!.style.opacity = String(range(p, 0.88, 1));
  });

  return (
    <section id="clubhouse" ref={root} data-tone="dark" aria-labelledby="clubhouse-title" className="relative bg-ink motion-safe:h-[300svh] max-lg:motion-safe:h-[240svh]">
      <div className="stage">
        <h2 id="clubhouse-title" className="wide text-giant gutter pt-24 pb-10 text-center font-[350] motion-safe:p-0">
          <span ref={upper} className="block motion-safe:absolute motion-safe:inset-x-0 motion-safe:bottom-[calc(50svh+5.5svh)]">
            When the sun goes,
          </span>{' '}
          <span ref={lower} className="block motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-[calc(50svh+5.5svh)]">
            the clubhouse glows
          </span>
        </h2>
        <div ref={frame} className="relative h-[80svh] overflow-hidden motion-safe:absolute motion-safe:inset-0 motion-safe:h-auto motion-safe:[clip-path:inset(47svh_5vw)] max-lg:motion-safe:[clip-path:inset(47svh_5vw_calc(47svh+100lvh-100svh))]">
          <picture>
            <source media="(max-width: 767px) and (max-aspect-ratio: 7/10)" srcSet="/images/clubhouse-tall.webp" />
            <img
              ref={image}
              src="/images/clubhouse-full.webp"
              srcSet="/images/clubhouse-1024.webp 1024w, /images/clubhouse-full.webp 1679w"
              sizes="max(100vw, 178vh)"
              width={1679}
              height={937}
              loading="lazy"
              alt="Illustration of a glass-walled clubhouse beside a curved pool at dusk"
              className="absolute inset-0 size-full object-cover object-[32%_50%]"
            />
          </picture>
          <div className="absolute inset-0 bg-linear-to-t from-night/90 via-night/10 to-transparent" />
          <div ref={caption} className="gutter absolute inset-x-0 bottom-0 max-lg:motion-safe:bottom-[calc(100lvh-100svh)] grid gap-4 pb-10 max-lg:pb-20 motion-safe:opacity-0 lg:grid-cols-[1fr_auto] lg:items-end lg:pb-14">
            <p className="wide max-w-[22ch] text-[clamp(1.5rem,2.9vw,3.25rem)] leading-[1.1] tracking-[-0.03em]">
              Proposed to be the largest clubhouse in Global Business City.
            </p>
            <p className="text-sm text-white/85">Illustrative image. The final design may differ.</p>
          </div>
          <div ref={night} className="absolute inset-0 bg-ink opacity-0" />
        </div>
      </div>
    </section>
  );
}
