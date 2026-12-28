import {useRef} from 'react';
import {amenityIndex} from '../content';
import {easeOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/** The named amenities, set large. Each line slides in from the side as it arrives. */
function Row({group, items}: (typeof amenityIndex)[number]) {
  const line = useRef<HTMLUListElement>(null);
  const ref = useScene<HTMLDivElement>('travel', (p, {w}) => {
    const k = easeOut(range(p, 0.04, 0.36));
    line.current!.style.transform = `translate3d(${(1 - k) * w * 0.12}px, 0, 0)`;
    line.current!.style.opacity = String(0.15 + 0.85 * k);
  });
  return (
    <div ref={ref} className="grid gap-3 border-t border-white/20 py-7 lg:grid-cols-12 lg:gap-8 lg:py-10">
      <h3 className="text-mist lg:col-span-3 lg:pt-2">{group}</h3>
      <ul ref={line} className="wide flex flex-wrap gap-x-[1.1em] gap-y-1 text-[clamp(1.5rem,2.9vw,3.5rem)] leading-[1.15] font-[350] tracking-[-0.035em] lg:col-span-9">
        {items.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>
  );
}

export function AmenityIndex() {
  return (
    <section data-tone="dark" aria-labelledby="amenity-index-title" className="overflow-hidden bg-ink pt-10 pb-20 lg:pt-32 lg:pb-32">
      <div className="gutter">
        <h2 id="amenity-index-title" className="wide text-title max-w-[17ch] font-[350]">
          50+ lifestyle amenities, all within the community
        </h2>
        <div className="mt-12 lg:mt-20">
          {amenityIndex.map((g) => (
            <Row key={g.group} {...g} />
          ))}
        </div>
      </div>
    </section>
  );
}
