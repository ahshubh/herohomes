import {useRef} from 'react';
import {travelTimes} from '../content';
import {easeOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

const LONGEST = Math.max(...travelTimes.map((t) => t.minutes));

/** Each road is as long as the drive: the lines share one scale of minutes. */
export function Connectivity() {
  const lines = useRef<HTMLSpanElement[]>([]);
  const root = useScene<HTMLElement>('travel', (p) => {
    lines.current.forEach((n, i) => (n.style.transform = `scaleX(${easeOut(range(p, 0.16 + i * 0.05, 0.5 + i * 0.05))})`));
  });
  return (
    <section ref={root} data-tone="dark" aria-labelledby="connectivity-title" className="bg-ink pt-16 pb-24 lg:pt-24 lg:pb-40">
      <div className="gutter grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 id="connectivity-title" className="wide text-title font-[350]">
            Close to the main roads
          </h2>
          <p className="mt-6 max-w-[36ch] text-mist">Approximate drive times. They depend on your route and the traffic, so try the drive on your site visit.</p>
        </div>
        <ul className="space-y-8 lg:col-span-7 lg:col-start-6 lg:space-y-10">
          {travelTimes.map((t, i) => (
            <li key={t.place}>
              <p className="flex items-baseline justify-between gap-6">
                <span className="text-[clamp(1.25rem,1.8vw,1.875rem)] leading-tight tracking-[-0.02em]">{t.place}</span>
                <span className="wide text-[clamp(1.5rem,2.4vw,2.75rem)] leading-none font-[350] tracking-[-0.04em] whitespace-nowrap">{t.minutes} min</span>
              </p>
              <span aria-hidden="true" className="mt-4 block h-0.5 bg-white/15">
                <span
                  ref={(n) => {
                    if (n) lines.current[i] = n;
                  }}
                  className="block h-full origin-left bg-lamp"
                  style={{width: `${(t.minutes / LONGEST) * 100}%`}}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
