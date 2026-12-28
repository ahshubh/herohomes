import {useRef} from 'react';
import {questions} from '../content';
import {easeOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/** One question. Native <details>, so every answer is in the page and works without scripts. */
function Question({q, a, open}: {q: string; a: string; open: boolean}) {
  const inner = useRef<HTMLDivElement>(null);
  const ref = useScene<HTMLDetailsElement>('travel', (p) => {
    const k = easeOut(range(p, 0.03, 0.3));
    inner.current!.style.transform = `translate3d(0, ${(1 - k) * 2.5}rem, 0)`;
    inner.current!.style.opacity = String(k);
  });
  return (
    <details ref={ref} open={open} className="group border-b border-night/25">
      <summary className="list-none py-5 lg:py-7 [&::-webkit-details-marker]:hidden">
        <div ref={inner} className="flex items-baseline justify-between gap-6">
          <h3 className="text-[clamp(1.25rem,1.9vw,2rem)] leading-tight tracking-[-0.025em]">{q}</h3>
          <span aria-hidden="true" className="text-2xl leading-none transition-transform duration-300 group-open:rotate-45">+</span>
        </div>
      </summary>
      <p className="max-w-[62ch] pb-7 text-ash lg:pb-9">{a}</p>
    </details>
  );
}

export function Questions() {
  return (
    <section id="questions" data-tone="light" aria-labelledby="questions-title" className="bg-stone pt-24 pb-24 text-night lg:pt-40 lg:pb-40">
      <div className="gutter grid gap-10 lg:grid-cols-12 lg:gap-8">
        <h2 id="questions-title" className="wide text-title font-[350] lg:col-span-4">
          Hero Homes DMIC, explained
        </h2>
        <div className="border-t border-night/25 lg:col-span-7 lg:col-start-6">
          {questions.map((x, i) => (
            <Question key={x.q} {...x} open={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
