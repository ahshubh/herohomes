import {Fragment, useRef} from 'react';
import {easeInOut, easeOut, lerp, range} from '../lib/math';
import {useScene} from '../lib/scroll';
import type {Ask} from './Enquiry';
import {Magnetic} from './Magnetic';

/**
 * Arrival, then the overview, in one pinned shot.
 *
 *   0.00 – 0.42  four layers part: sky, title, skyline, near garden. The title
 *                sets behind the towers.
 *   0.40 – 0.74  the frame closes in to a window on a clay wall
 *   0.60 – 0.86  the overview headline is laid across the window's edge
 */
const FIT = 'absolute inset-0 size-full object-cover object-[52%_50%] md:object-[60%_50%]';

function Layer({name, alt = ''}: {name: 'sky' | 'skyline' | 'near'; alt?: string}) {
  return (
    <picture>
      {/* Upright phones get a full-resolution crop of the part they can see. */}
      <source media="(max-width: 767px) and (max-aspect-ratio: 7/10)" srcSet={`/images/${name}-tall.webp`} />
      <source media="(max-width: 767px)" srcSet={`/images/${name}-1024.webp`} />
      <img src={`/images/${name}-full.webp`} alt={alt} width={1672} height={941} fetchPriority="high" className={FIT} />
    </picture>
  );
}

const LINES = ['Approximately', '17 acres, set', 'aside for living'];

export function Hero({onAsk}: {onAsk: Ask}) {
  const el = {
    stage: useRef<HTMLDivElement>(null),
    frame: useRef<HTMLDivElement>(null),
    sky: useRef<HTMLDivElement>(null),
    title: useRef<HTMLDivElement>(null),
    skyline: useRef<HTMLDivElement>(null),
    near: useRef<HTMLDivElement>(null),
    dusk: useRef<HTMLDivElement>(null),
    copy: useRef<HTMLDivElement>(null),
    overview: useRef<HTMLDivElement>(null),
    body: useRef<HTMLDivElement>(null),
  };
  const lines = useRef<HTMLSpanElement[]>([]);

  const root = useScene<HTMLElement>('pin', (p, {wide}) => {
    const s = (k: keyof typeof el) => el[k].current!.style;
    const push = range(p, 0, 0.74);
    s('sky').transform = `scale(${1 + push * 0.03})`;
    s('skyline').transform = `scale(${1 + push * 0.07})`;
    s('near').transform = `translate3d(0, ${push * 3}%, 0) scale(${1 + push * 0.2})`;
    s('title').transform = `translate3d(0, ${range(p, 0.02, 0.44) * 58}svh, 0)`;
    s('copy').opacity = String(1 - range(p, 0.08, 0.24));
    s('copy').visibility = p > 0.24 ? 'hidden' : 'visible';

    const c = easeInOut(range(p, 0.4, 0.74));
    const end = wide ? [13, 5, 11, 34] : [11, 6, 50, 6];
    s('frame').clipPath = wide
      ? `inset(${end.map((v, i) => `${v * c}${i % 2 ? 'vw' : 'svh'}`).join(' ')})`
      : `inset(${end[0] * c}svh ${end[1] * c}vw calc(${end[2] * c}svh + (100lvh - 100svh) * ${c}) ${end[3] * c}vw)`;
    s('stage').backgroundColor = c > 0 ? 'var(--color-clay)' : '';
    s('dusk').opacity = String(c * 0.45);

    s('overview').visibility = p > 0.5 ? 'visible' : 'hidden';
    lines.current.forEach((line, i) => {
      line.style.transform = `translateY(${lerp(110, 0, easeOut(range(p, 0.55 + i * 0.05, 0.71 + i * 0.05)))}%)`;
    });
    s('body').opacity = String(range(p, 0.76, 0.88));
  });

  return (
    <section id="top" ref={root} data-tone="dark" className="relative motion-safe:h-[340svh] max-lg:motion-safe:h-[280svh]">
      <span id="overview" className="absolute motion-safe:top-[215svh] max-lg:motion-safe:top-[162svh] motion-reduce:top-[100svh]" />
      <div ref={el.stage} className="stage bg-night motion-reduce:bg-clay">
        <div ref={el.frame} className="relative h-svh min-h-[34rem] short:min-h-[20rem] overflow-hidden motion-safe:absolute motion-safe:inset-0">
          <div className="doors absolute inset-0">
            <div className="doors-settle absolute inset-0">
              <div ref={el.sky} className="absolute inset-0 origin-[60%_60%]">
                <Layer name="sky" />
              </div>
              <div className="absolute inset-0 bg-linear-to-b from-ink/55 to-transparent to-55%" />
              <div ref={el.title} className="gutter absolute inset-x-0 top-[15svh] md:top-[17svh] short:top-[4.25rem]">
                <h1 className="title-rise">
                  <span className="wide block text-[clamp(2.9rem,7.1vw,9.5rem)] leading-[0.95] font-[350] tracking-[-0.05em] whitespace-nowrap">Hero Homes</span>{' '}
                  <span className="mt-3 block text-[clamp(1.0625rem,1.55vw,1.75rem)] leading-snug max-[389px]:text-[0.95rem] max-[359px]:text-[0.84rem] md:mt-5 short:mt-2">Global Business City, DMIC, Greater Noida</span>
                </h1>
              </div>
              <div ref={el.skyline} className="absolute inset-0 origin-[60%_85%]">
                <Layer name="skyline" alt="Illustration of residential towers above a clubhouse, pool and gardens at sunset" />
              </div>
              <div ref={el.near} className="absolute inset-0 origin-[50%_100%]">
                <Layer name="near" />
              </div>
            </div>
          </div>
          <div ref={el.dusk} className="absolute inset-0 bg-ink opacity-0" />
          <div ref={el.copy} className="absolute inset-0 max-lg:bottom-auto max-lg:h-svh">
            <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-night/75 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-night via-night/60 to-transparent" />
            <div className="gutter absolute inset-x-0 bottom-0 flex flex-col gap-7 pb-9 short:gap-3 short:pb-5 lg:flex-row lg:items-end lg:justify-between lg:pb-12">
              <div>
                <p className="line-up max-w-[30ch] short:max-w-none text-lead">
                  <span>2 and 3 BHK apartments from 1,225 to 2,100 sq. ft.</span>
                </p>
                <p className="mt-3 text-sm text-white/85">Illustrative image, not a photograph.</p>
              </div>
              <span aria-hidden="true" className="cue absolute bottom-0 left-1/2 hidden h-16 w-px bg-white lg:block" />
              <div className="flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <a href="#residences" className="btn w-full bg-white text-night hover:bg-lamp">
                    Explore Residences
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href="#enquiry" onClick={() => onAsk({interestedIn: 'Price List'})} className="btn w-full border border-white/70 hover:bg-white hover:text-night">
                    Request Price List
                  </a>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>

        <div ref={el.overview} className="gutter flex flex-col py-20 motion-safe:pointer-events-none motion-safe:invisible motion-safe:absolute motion-safe:inset-0 motion-safe:py-0">
          <h2 className="wide text-title font-[350] motion-safe:mt-[46svh] lg:motion-safe:mt-[27svh]">
            {LINES.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.12em]">
                <span
                  ref={(n) => {
                    if (n) lines.current[i] = n;
                  }}
                  className="block"
                >
                  {l.split('.').map((part, k) => (
                    <Fragment key={part}>
                      {k > 0 && <span className="mx-[0.07em]">.</span>}
                      {part}
                    </Fragment>
                  ))}{' '}
                </span>
              </span>
            ))}
          </h2>
          <div ref={el.body} className="mt-6 max-w-[34ch] text-lead lg:mt-[6svh] lg:max-w-[26vw]">
            <p>A residential development inside the 747-acre Integrated Industrial Township of the Delhi-Mumbai Industrial Corridor.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
