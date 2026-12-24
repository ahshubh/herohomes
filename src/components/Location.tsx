import {useRef} from 'react';
import {map} from '../data/map';
import {easeInOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/**
 * A real map, drawn by the scroll. Every line is projected OpenStreetMap
 * geometry (scripts/build-map.py), so the route is one you could drive.
 */
const t = map.township;

export function Location() {
  const roads = useRef<SVGGElement>(null);
  const route = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const site = useRef<SVGGElement>(null);
  const airport = useRef<SVGGElement>(null);
  const view = useRef<SVGGElement>(null);
  const steps = useRef<HTMLLIElement[]>([]);

  const root = useScene<HTMLElement>('pin', (p, {wide}) => {
    const draw = 1 - easeInOut(range(p, 0, 0.3));
    roads.current!.querySelectorAll('path').forEach((n) => (n.style.strokeDashoffset = String(draw)));
    site.current!.style.opacity = String(range(p, 0.2, 0.3));
    const k = easeInOut(range(p, 0.36, 0.8));
    route.current!.style.strokeDashoffset = String(1 - k);
    const pt = route.current!.getPointAtLength(route.current!.getTotalLength() * k);
    head.current!.setAttribute('cx', String(pt.x));
    head.current!.setAttribute('cy', String(pt.y));
    head.current!.style.opacity = k > 0 && k < 1 ? '1' : '0';
    airport.current!.style.opacity = String(0.35 + 0.65 * range(p, 0.76, 0.84));
    // Begin close on the township, then pull back until the airport is in view.
    const z = 1 + (wide ? 0.9 : 0.35) * (1 - easeInOut(range(p, 0.16, 0.7)));
    view.current!.setAttribute('transform', `translate(${t.x} ${t.y}) scale(${z}) translate(${-t.x} ${-t.y})`);
    const now = p < 0.36 ? 0 : p < 0.76 ? 1 : 2;
    steps.current.forEach((n, i) => {
      n.dataset.on = String(i <= now);
      n.dataset.now = String(i === now);
    });
  });

  return (
    <section id="location" ref={root} data-tone="dark" aria-labelledby="location-title" className="relative bg-ink motion-safe:h-[320svh] max-lg:motion-safe:h-[260svh]">
      <div className="stage flex flex-col justify-end short:flex-row-reverse short:items-center lg:justify-center lg:motion-reduce:flex-row-reverse lg:motion-reduce:items-center">
        <svg
          viewBox={`0 0 ${map.width} ${map.height}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Map of Greater Noida: the township beside the Eastern Peripheral Expressway in the north, and Noida International Airport at Jewar in the south, linked by the Yamuna Expressway."
          className="h-[55svh] w-full max-lg:-translate-x-6 short:h-[26rem] short:w-[46vw] max-[479px]:[@media(max-height:600px)]:h-[46svh] short:-translate-x-16 short:my-10 overflow-visible motion-safe:absolute motion-safe:top-[2svh] motion-safe:right-0 lg:right-[4vw] lg:h-svh lg:w-[52vw] lg:motion-safe:top-0"
        >
          <g ref={view} fontFamily="var(--font-sans)">
            <g ref={roads} fill="none" stroke="#5d6b84" strokeWidth="2.5" strokeLinejoin="round">
              {[map.peripheral, map.noidaExpressway, map.yamunaExpressway].map((d) => (
                <path key={d.slice(0, 24)} d={d} pathLength={1} strokeDasharray="1" />
              ))}
            </g>
            <g fill="#b7bfcc" className="text-[25px] max-lg:[@media(max-height:700px)]:text-[32px] max-[479px]:[@media(max-height:600px)]:text-[36px]! lg:text-[17px]">
              <text x="512" y="392">Eastern Peripheral</text>
              <text x="512" y="419" className="max-lg:[@media(max-height:700px)]:translate-y-2">Expressway</text>
              <text x="424" y="600">Yamuna Expressway</text>
              <text x="306" y="268" textAnchor="end">Pari Chowk</text>
              <text x="402" y="176" textAnchor="end">Boraki station</text>
              <circle cx={map.pariChowk[0]} cy={map.pariChowk[1]} r="4" />
              <circle cx={map.boraki[0]} cy={map.boraki[1]} r="4" />
            </g>
            <path ref={route} d={map.route} pathLength={1} strokeDasharray="1" fill="none" stroke="var(--color-lamp)" strokeWidth="4" strokeLinejoin="round" />
            <circle ref={head} r="8" fill="#fff" opacity="0" />
            <g ref={airport}>
              <path d={map.airport} fill="#fff" />
              <text x="520" y="962" textAnchor="middle" className="text-[29px] max-lg:[@media(max-height:700px)]:-translate-x-5 max-lg:[@media(max-height:700px)]:text-[34px] max-[479px]:[@media(max-height:600px)]:text-[38px]! lg:text-[23px]" fill="#fff">
                Noida International Airport, Jewar
              </text>
            </g>
            <g ref={site}>
              <rect x={t.x - t.side / 2} y={t.y - t.side / 2} width={t.side} height={t.side} fill="var(--color-lamp)" />
              <text x={t.x + 32} y={t.y - 12} className="text-[34px] max-lg:[@media(max-height:700px)]:text-[40px] lg:text-[25px]" fill="#fff">Hero Homes</text>
              <text x={t.x + 32} y={t.y + 16} className="max-lg:[@media(max-height:700px)]:translate-y-2 text-[25px] max-lg:[@media(max-height:700px)]:text-[32px] max-[479px]:[@media(max-height:600px)]:text-[36px]! lg:text-[17px]" fill="#fff">Global Business City</text>
            </g>
          </g>
        </svg>

        <div className="gutter relative bg-linear-to-t from-ink from-95% to-transparent pt-4 pb-18 max-lg:motion-safe:pb-[calc(4.5rem+100lvh-100svh)] short:w-[54vw] short:pb-4 lg:max-w-[52vw] lg:bg-none lg:py-0">
          <h2 id="location-title" className="wide text-title font-[350]">
            South to the airport
          </h2>
          <ol className="mt-4 max-lg:motion-safe:grid max-lg:motion-reduce:space-y-2.5 lg:mt-12 lg:max-w-[30vw] lg:space-y-6 lg:text-lead">
            {[
              'Global Business City sits in the DMIC Integrated Industrial Township, Greater Noida.',
              'The Yamuna Expressway runs south from Greater Noida.',
              'It connects to the international airport at Jewar.',
            ].map((s, i) => (
              <li
                key={s}
                ref={(n) => {
                  if (n) steps.current[i] = n;
                }}
                data-now={i === 0}
                className="border-l-2 border-lamp pl-4 max-lg:motion-safe:[grid-area:1/1] max-lg:motion-safe:data-[now=false]:opacity-0 transition-[color,border-color,opacity] duration-500 data-[on=false]:border-white/20 data-[on=false]:text-white/60"
              >
                {s}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-mist lg:mt-12">
            North is up. Township drawn to scale at its approximate position. ©{' '}
            <a href="https://www.openstreetmap.org/copyright" rel="noopener" className="underline underline-offset-4 max-lg:py-3">
              OpenStreetMap contributors
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
