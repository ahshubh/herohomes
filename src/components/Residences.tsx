import {useRef, useState} from 'react';
import {residences, sizeLabel} from '../content';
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

export function Residences({onAsk}: {onAsk: Ask}) {
  const [i, setI] = useState(0);
  const r = residences[i];
  const [small = 0, large = 0] = r.sizes.length === 1 ? [r.sizes[0], r.sizes[0]] : r.sizes;

  return (
    <section id="residences" data-tone="light" aria-labelledby="residences-title" className="relative bg-stone pt-36 pb-24 text-night lg:pt-[24vh] lg:pb-40">
      <Curve />
      <div className="gutter relative">
        <h2 id="residences-title" className="wide text-title max-w-[16ch] font-[350]">
          Two and three bedrooms, four ways
        </h2>

        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-8">
          <div role="group" aria-label="Choose an apartment" className="border-t border-night/25 lg:col-span-7">
            {residences.map((x, n) => (
              <button
                key={x.name}
                type="button"
                aria-pressed={n === i}
                onClick={() => setI(n)}
                className="group flex w-full items-baseline justify-between gap-6 border-b border-night/25 py-5 text-left lg:py-7"
              >
                <span className={`text-[clamp(1.5rem,3.1vw,3.75rem)] leading-[1.05] tracking-[-0.035em] transition-[font-stretch,color,translate] duration-500 ease-out ${n === i ? 'wide text-night' : 'text-ash group-hover:translate-x-3 group-hover:text-night'}`}>
                  {x.name}
                </span>
                <span className="hidden shrink-0 text-ash sm:block">{sizeLabel(x)}</span>
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 lg:pl-10">
            <div aria-hidden="true" className="relative aspect-square w-full max-w-[34rem] short:max-w-[16rem] border-b border-l border-night/40">
              <div
                className={`absolute bottom-0 left-0 border transition-[width,height,opacity] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] ${r.sizes.length ? 'border-clay' : 'border-dashed border-night/60'}`}
                style={{width: large ? side(large) : '80%', height: large ? side(large) : '80%'}}
              />
              <div
                className="absolute bottom-0 left-0 bg-clay transition-[width,height] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]"
                style={{width: small ? side(small) : 0, height: small ? side(small) : 0}}
              />
              <p className={`absolute bottom-5 left-5 text-lg ${r.sizes.length ? 'text-white' : 'text-night'}`}>{r.sizes.length ? 'Total area, to scale' : 'Size not yet listed'}</p>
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
