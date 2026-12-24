import {useEffect, useRef, useState} from 'react';
import {brand, nav} from '../content';
import {onFrame} from '../lib/scroll';

/**
 * Steps aside while you scroll down, returns when you scroll up, and takes its
 * colour from the scene underneath (`data-tone` on each section).
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('[data-tone]')].filter((n) => n.tagName === 'SECTION' || n.tagName === 'FOOTER');
    const enquiry = document.getElementById('enquiry')!;
    let last = -1;
    let anchor = window.scrollY; // where the current direction of travel began
    let down = false;
    return onFrame(() => {
      const y = window.scrollY;
      if (y === last) return;
      const h = window.innerHeight;
      const goingDown = y > last && last >= 0;
      if (goingDown !== down) {
        down = goingDown;
        anchor = last;
      }
      last = y;
      const d = header.current!.dataset;
      if (y < h * 0.5) d.hidden = 'false';
      else if (Math.abs(y - anchor) > 24) d.hidden = String(down);
      d.filled = String(y > h * 0.2);
      const under = sections.find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= 40 && r.bottom > 40;
      });
      if (under) progress.current!.dataset.tone = d.tone = under.dataset.tone!;
      progress.current!.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - h)})`;
      const e = enquiry.getBoundingClientRect().top;
      setShowBar(y > h * 0.9 && e > h * 0.7);
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The page behind an open phone menu stays put.
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => void (document.documentElement.style.overflow = '');
  }, [open]);

  return (
    <>
      <span aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-0.5">
        <span ref={progress} data-tone="dark" className="block h-full origin-left bg-night data-[tone=dark]:bg-white" style={{transform: 'scaleX(0)'}} />
      </span>
      {/* Phone menu: a curtain behind the header row. */}
      <nav id="menu" aria-label="Mobile" inert={!open} className={`gutter fixed inset-0 z-[49] flex flex-col overflow-y-auto overscroll-contain [&>a:first-child]:mt-auto bg-clay pt-24 pb-10 text-white transition-[clip-path] duration-700 ease-[cubic-bezier(0.75,0,0.15,1)] lg:hidden ${open ? '[clip-path:inset(0)]' : '[clip-path:inset(0_0_100%_0)]'}`}>
        {nav.map((n) => (
          <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="wide block py-2.5 text-[2.25rem] short:py-1.5 short:text-2xl leading-tight font-[350] tracking-[-0.04em]">
            {n.label}
          </a>
        ))}
        <a href="#enquiry" onClick={() => setOpen(false)} className="btn mt-8 w-full bg-white text-night">
          Enquire Now
        </a>
      </nav>

      <header ref={header} data-tone="dark" data-filled="false" data-open={open} className="site-header fixed inset-x-0 top-0 z-50">
        <div className="gutter flex h-[4.5rem] items-center justify-between gap-6">
          <a href="#top" onClick={() => setOpen(false)} className="site-logo">
            <img src={brand.logoOnDark} alt={brand.name} width={640} height={352} />
            <img src={brand.logo} alt="" width={640} height={352} className="on-light" />
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="link bg-[length:0_1px] font-medium hover:bg-[position:0_100%] hover:bg-[length:100%_1px]">
                {n.label}
              </a>
            ))}
            <a href="#enquiry" className="btn min-h-11 border border-current px-5 py-2 hover:border-night hover:bg-night hover:text-white">
              Enquire Now
            </a>
          </nav>
          <button type="button" className="-mr-3 min-h-11 px-3 font-semibold lg:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>

      {/* Phones keep the enquiry one tap away between the hero and the form. */}
      <div inert={!showBar || open} className={`fixed inset-x-0 bottom-0 z-40 transition-transform duration-500 lg:hidden ${showBar && !open ? '' : 'translate-y-full'}`}>
        <a href="#enquiry" className="btn w-full bg-white text-night shadow-[0_-1px_0_rgb(12_16_24/0.2)]">
          Enquire Now
        </a>
      </div>
    </>
  );
}
