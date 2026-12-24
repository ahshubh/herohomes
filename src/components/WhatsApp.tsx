import {useEffect, useRef} from 'react';
import {whatsapp} from '../content';

type Box = {left: number; top: number; right: number; bottom: number};

/** Text and controls on screen that the button must not cover. */
function obstacles(self: HTMLElement): Box[] {
  const h = window.innerHeight;
  const out: Box[] = [];
  const add = (r: Box) => r.right > r.left && r.bottom > 0 && r.top < h && r.right > window.innerWidth / 2 && out.push(r);
  const shown = (n: Element) => !self.contains(n) && !n.closest('[inert]') && (n.checkVisibility?.({opacityProperty: true, visibilityProperty: true}) ?? true);
  // A tall control is a picture that opens; resting on part of it is fine.
  document.querySelectorAll('a, button, input, select, textarea, summary').forEach((n) => {
    const r = n.getBoundingClientRect();
    if (r.height < 160 && shown(n)) add(r);
  });
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const parent = walk.currentNode.parentElement!;
    if (!walk.currentNode.nodeValue!.trim() || parent.closest('script, style, noscript, option')) continue;
    range.selectNodeContents(walk.currentNode);
    const r = range.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= h || !shown(parent)) continue;
    for (const line of range.getClientRects()) add(line);
  }
  return out;
}

/**
 * Always on screen. It rests in the lower right corner and, once scrolling
 * settles, slides up or folds to its icon if it would cover text or a control.
 */
export function WhatsApp() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    const phone = window.matchMedia('(max-width: 639.98px), (max-width: 1023.98px) and (max-height: 500px)');
    const place = () => {
      const [w, h] = [document.documentElement.clientWidth, window.innerHeight];
      const css = getComputedStyle(el);
      const px = (name: string) => {
        const probe = css.getPropertyValue(name).trim();
        return probe.endsWith('vw') ? (parseFloat(probe) * w) / 100 : parseFloat(probe) * 16;
      };
      const size = w >= 1024 ? 56 : px('--wa-size'); // folded, a desktop button is 44
      const base = px('--wa-bottom');
      const boxes = obstacles(el);
      const air = w >= 1024 ? 6 : 1; // phone form rows leave just enough room
      const covered = (width: number, right: number, lift: number) => {
        const a = {left: w - right - width - air, right: w - right + air, bottom: h - base - lift + air, top: h - base - lift - size - air};
        return boxes.reduce((sum, b) => sum + Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), 0);
      };
      const now = parseFloat(el.dataset.lift ?? '0');
      const find = (width: number, right: number, reach: number) => {
        const highest = Math.max(0, h * reach - base - size);
        let best = {lift: 0, area: Infinity};
        const steps = [0, now];
        for (let lift = 4; lift <= highest; lift += 4) steps.push(lift);
        for (const lift of steps) {
          const area = covered(width, right, Math.min(lift, highest));
          if (area < best.area) best = {lift: Math.min(lift, highest), area};
          if (!area) break;
        }
        return best;
      };
      const full = phone.matches ? null : find(size + label.current!.offsetWidth, px('--wa-right'), 0.55);
      const spot = full?.area === 0 ? full : w >= 1024 ? find(44, (w * 0.05 - 44) / 2, 0.72) : find(size, px('--wa-right'), 0.72);
      el.dataset.compact = String(spot !== full);
      el.dataset.lift = String(spot.lift);
      el.style.setProperty('--wa-lift', `${-spot.lift}px`);
    };
    let soon = 0;
    let later = 0;
    const settle = () => {
      clearTimeout(soon);
      clearTimeout(later);
      soon = window.setTimeout(place, 160);
      later = window.setTimeout(place, 900); // scenes and the header finish moving
    };
    place();
    settle();
    document.fonts?.ready.then(settle);
    const moved = (e: Event) => void (el.contains(e.target as Node) || settle());
    const events = ['scroll', 'resize', 'focusin', 'click'] as const;
    const ends = ['transitionend', 'animationend'] as const;
    ends.forEach((e) => window.addEventListener(e, moved));
    events.forEach((e) => window.addEventListener(e, settle, {passive: true}));
    return () => {
      clearTimeout(soon);
      clearTimeout(later);
      events.forEach((e) => window.removeEventListener(e, settle));
      ends.forEach((e) => window.removeEventListener(e, moved));
    };
  }, []);

  return (
    <div ref={root} className="wa">
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Connect with us now on WhatsApp (opens in a new tab)">
        <span className="wa-label">
          <span ref={label}>CONNECT WITH US NOW</span>
        </span>
        <span className="wa-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </span>
      </a>
    </div>
  );
}
