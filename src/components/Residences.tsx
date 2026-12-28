import {useRef, useState} from 'react';
import {residences, sizeLabel, type Residence} from '../content';
import {easeInOut, easeOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';
import type {Ask} from './Enquiry';

const LARGEST = 2100;
/** Side of a square whose area is proportional to the apartment's, as a % of the largest. */
const side = (sqft: number) => `${Math.sqrt(sqft / LARGEST) * 100}%`;

/** The curve of the amenity screens, flattening into the stone page as it arrives. */
function Curve() {
  const curve = useRef<HTMLDivElement>(null);
  const ref = useScene<HTMLDivElement>('travel', (p) => {
    curve.current!.style.transform = `scaleY(${1 - p})`;
  });
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-px h-[14vw] motion-reduce:hidden">
      <div ref={curve} className="h-full origin-top rounded-b-[50%_100%] bg-ink" />
    </div>
  );
}

const TITLE = ['Two and three', 'bedrooms, four ways'];

/** The headline climbs out of its own baseline, one line after the other. */
function Title() {
  const lines = useRef<HTMLSpanElement[]>([]);
  const note = useRef<HTMLParagraphElement>(null);
  const ref = useScene<HTMLDivElement>('travel', (p) => {
    lines.current.forEach((n, i) => (n.style.transform = `translate3d(0, ${(1 - easeOut(range(p, 0.1 + i * 0.09, 0.38 + i * 0.09))) * 110}%, 0)`));
    const k = easeOut(range(p, 0.32, 0.52));
    note.current!.style.opacity = String(k);
    note.current!.style.transform = `translate3d(0, ${(1 - k) * 2}rem, 0)`;
  });
  return (
    <div ref={ref}>
      <h2 id="residences-title" className="wide text-title font-[350]">
        {TITLE.map((t, i) => (
          <span key={t} className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
            <span
              ref={(n) => {
                if (n) lines.current[i] = n;
              }}
              className="block"
            >
              {t}{' '}
            </span>
          </span>
        ))}
      </h2>
      <p ref={note} className="mt-6 max-w-[40ch] text-lead text-ash">Spacious layouts, planned for comfortable family living.</p>
    </div>
  );
}

/** A rule is drawn, then the apartment's name rises from behind it. */
function Row({x, on, onPick}: {x: Residence; on: boolean; onPick: () => void}) {
  const name = useRef<HTMLSpanElement>(null);
  const size = useRef<HTMLSpanElement>(null);
  const rule = useRef<HTMLSpanElement>(null);
  const ref = useScene<HTMLDivElement>('travel', (p, {w}) => {
    const k = easeOut(range(p, 0.08, 0.4));
    rule.current!.style.transform = `scaleX(${easeInOut(range(p, 0.02, 0.36))})`;
    name.current!.style.transform = `translate3d(${(1 - k) * w * 0.05}px, ${(1 - k) * 105}%, 0)`;
    size.current!.style.opacity = String(range(p, 0.26, 0.42));
  });
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-pressed={on} onClick={onPick} className="group flex w-full items-baseline justify-between gap-6 py-5 text-left lg:py-7">
        <span className="-my-[0.15em] block grow overflow-hidden py-[0.15em] text-[clamp(1.5rem,3.1vw,3.75rem)]">
          <span ref={name} className="block">
            <span className={`block leading-[1.05] tracking-[-0.035em] transition-[font-stretch,color,translate] duration-500 ease-out ${on ? 'wide text-night' : 'text-ash group-hover:translate-x-3 group-hover:text-night'}`}>
              {x.name}
            </span>
          </span>
        </span>
        <span ref={size} className="hidden shrink-0 text-ash sm:block">{sizeLabel(x)}</span>
      </button>
      <span ref={rule} aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-px origin-left bg-night/25" />
    </div>
  );
}

export function Residences({onAsk}: {onAsk: Ask}) {
  const [i, setI] = useState(0);
  const r = residences[i];
  const plot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  // The square is built up from its corner as the plot scrolls into view.
  const site = useScene<HTMLDivElement>('travel', (p) => {
    plot.current!.style.transform = `scale(${easeInOut(range(p, 0.12, 0.5))})`;
    label.current!.style.opacity = String(range(p, 0.44, 0.52));
  });
  const [small = 0, large = 0] = r.sizes.length === 1 ? [r.sizes[0], r.sizes[0]] : r.sizes;

  return (
    <section id="residences" data-tone="light" aria-labelledby="residences-title" className="relative bg-stone pt-36 pb-24 text-night lg:pt-[24vh] lg:pb-40">
      <Curve />
      <div className="gutter relative">
        <Title />

        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-8">
          <div role="group" aria-label="Choose an apartment" className="border-t border-night/25 lg:col-span-7">
            {residences.map((x, n) => (
              <Row key={x.name} x={x} on={n === i} onPick={() => setI(n)} />
            ))}
          </div>

          <div className="lg:col-span-5 lg:pl-10">
            <div ref={site} aria-hidden="true" className="relative aspect-square w-full max-w-[34rem] short:max-w-[16rem] border-b border-l border-night/40">
              <div ref={plot} className="absolute inset-0 origin-bottom-left">
                <div
                  className={`absolute bottom-0 left-0 border transition-[width,height,opacity] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] ${r.sizes.length ? 'border-clay' : 'border-dashed border-night/60'}`}
                  style={{width: large ? side(large) : '80%', height: large ? side(large) : '80%'}}
                />
                <div
                  className="absolute bottom-0 left-0 bg-clay transition-[width,height] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]"
                  style={{width: small ? side(small) : 0, height: small ? side(small) : 0}}
                />
              </div>
              <p ref={label} className={`absolute bottom-5 left-5 text-lg ${r.sizes.length ? 'text-white' : 'text-night'}`}>{r.sizes.length ? 'Total area, to scale' : 'Size not yet listed'}</p>
            </div>
            <div aria-live="polite" className="mt-6">
              <p className="wide text-[clamp(1.75rem,2.7vw,3rem)] leading-tight tracking-[-0.03em]">{sizeLabel(r)}</p>
              <p className="mt-2 max-w-[44ch] text-ash">The square compares size only. It is not a floor plan. Ask us for the plan of this home.</p>
            </div>
            <a href="#enquiry" onClick={() => onAsk({preferredConfiguration: r.config, interestedIn: 'Apartment Details'})} className="btn mt-7 bg-night text-white hover:bg-clay max-sm:w-full">
              Ask about {r.name}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
