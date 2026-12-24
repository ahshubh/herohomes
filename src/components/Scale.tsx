import {useRef} from 'react';
import {easeOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/**
 * 17.5 acres inside 747, true to scale. The camera then flies into the small
 * square until its light fills the screen and becomes the page that follows.
 */
const RATIO = Math.sqrt(17.5 / 747);
// Where the small square's centre sits inside the large one.
const CX = 0.3;
const CY = 0.62;

export function Scale() {
  const world = useRef<HTMLDivElement>(null);
  const outline = useRef<HTMLDivElement>(null);
  const acres = useRef<HTMLSpanElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const small = useRef<HTMLDivElement>(null);

  const root = useScene<HTMLElement>('pin', (p, {w, h}) => {
    const grow = easeOut(range(p, 0, 0.28));
    outline.current!.style.clipPath = `inset(0 ${(1 - grow) * 100}% 0 0)`;
    acres.current!.textContent = String(Math.round(747 * grow));
    big.current!.style.opacity = String(1 - range(p, 0.46, 0.58));
    small.current!.style.opacity = String(range(p, 0.26, 0.36) * (1 - range(p, 0.5, 0.6)));

    // Exponential zoom reads as constant speed. The square is carried to the middle as it grows.
    const box = world.current!.offsetWidth;
    const site = box * RATIO;
    const z = range(p, 0.46, 0.97);
    const s = Math.exp(z * Math.log((Math.max(w, h) * 1.1) / site));
    const m = easeOut(range(z, 0, 0.6));
    const cx = world.current!.offsetLeft + box * CX;
    const cy = world.current!.offsetTop + box * CY;
    world.current!.style.transform = `translate3d(${(w / 2 - cx) * m}px, ${(h / 2 - cy) * m}px, 0) scale(${s})`;
  });

  return (
    <section ref={root} data-tone="dark" aria-label="17.5 acres within a 747-acre township" className="relative bg-ink motion-safe:h-[300svh] max-lg:motion-safe:h-[230svh]">
      <div className="stage grid place-items-center py-20 motion-safe:py-0">
        <div ref={world} className="relative aspect-square w-[min(84vw,72svh)] short:w-[21rem] [container-type:inline-size]" style={{transformOrigin: `${CX * 100}% ${CY * 100}%`}}>
          <div ref={outline} className="absolute inset-0 border border-mist" />
          <div ref={big} className="absolute top-[6%] left-[6%]">
            <p className="wide text-[12.5cqw] leading-none tracking-[-0.05em] tabular-nums">
              <span ref={acres}>747</span> acres
            </p>
            <p className="mt-2 text-mist">Integrated Industrial Township</p>
          </div>
          <div
            className="absolute bg-lamp"
            style={{width: `${RATIO * 100}%`, height: `${RATIO * 100}%`, left: `${(CX - RATIO / 2) * 100}%`, top: `${(CY - RATIO / 2) * 100}%`}}
          />
          <div ref={small} className="absolute" style={{left: `${(CX + RATIO / 2) * 100 + 4}%`, top: `${(CY - RATIO / 2) * 100}%`}}>
            <p className="wide text-[max(1.5rem,6cqw)] leading-none tracking-[-0.04em]">17<span className="mx-[0.07em]">.</span>5 acres</p>
            <p className="mt-2 text-mist max-sm:max-w-[13ch] max-sm:text-sm">Hero Homes, approximately</p>
          </div>
        </div>
      </div>
    </section>
  );
}
