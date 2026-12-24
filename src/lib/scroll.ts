import Lenis from 'lenis';
import {useEffect, useRef, type RefObject} from 'react';
import {clamp} from './math';

/**
 * One rAF loop for the page. Lenis advances first, then each scene reads its own
 * position and writes styles directly, so scrolling never re-renders React.
 */
const subscribers = new Set<() => void>();
let lenis: Lenis | null = null;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Phones on their side show the plain page. Matches the variants in src/index.css. */
export const STILL = '(min-width: 480px) and (max-width: 1023.98px) and (max-height: 500px)';

const PHONE = '(max-width: 1023.98px)';
let probe: HTMLElement | null = null;

/** The screen height with a phone's toolbars hidden, which does not change while scrolling. */
function largeHeight(): number {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
    document.body.append(probe);
  }
  return probe.offsetHeight || window.innerHeight;
}

export function startScroll(): () => void {
  if (!reducedMotion()) lenis = new Lenis({lerp: 0.1, anchors: true});
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    subscribers.forEach((fn) => fn());
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
}

export function onFrame(fn: () => void): () => void {
  subscribers.add(fn);
  return () => void subscribers.delete(fn);
}

export const lockScroll = (locked: boolean) => (locked ? lenis?.stop() : lenis?.start());

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, {duration: 1.1});
  else window.scrollTo({top: y});
}

type Draw = (p: number, view: {w: number; h: number; wide: boolean}) => void;

/**
 * Runs `draw` with an element's scroll progress, only while it is near the
 * screen and only when something changed. Never runs under reduced motion, so
 * every scene's markup must already read correctly without it.
 *
 * `pin`:    0 when a tall section pins, 1 when it is about to let go.
 * `travel`: 0 when the element's top enters at the bottom, 1 when it has left the top.
 */
export function useScene<T extends HTMLElement>(kind: 'pin' | 'travel', draw: Draw): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    if (reducedMotion() || window.matchMedia(STILL).matches) return;
    const phone = window.matchMedia(PHONE);
    let key = '';
    return onFrame(() => {
      const r = ref.current!.getBoundingClientRect();
      const w = window.innerWidth;
      const h = phone.matches ? largeHeight() : window.innerHeight;
      if (r.bottom < -h * 0.5 || r.top > h * 1.5) return;
      const p = kind === 'pin' ? clamp(-r.top / Math.max(1, r.height - h)) : clamp((h - r.top) / (h + r.height));
      const next = `${p.toFixed(5)}|${w}|${h}`;
      if (next === key) return;
      key = next;
      latest.current(p, {w, h, wide: w >= 1024});
    });
  }, [kind]);
  return ref;
}
