import {useRef} from 'react';
import {brand, nav} from '../content';
import {easeOut, range} from '../lib/math';
import {useScene} from '../lib/scroll';

/** The opening shot again, at night: the name rises behind the same towers. */
export function Footer() {
  const name = useRef<HTMLParagraphElement>(null);
  const towers = useRef<HTMLImageElement>(null);
  const root = useScene<HTMLElement>('travel', (p) => {
    const k = easeOut(range(p, 0.1, 0.5));
    name.current!.style.transform = `translate3d(0, ${(1 - k) * 75}%, 0)`;
    towers.current!.style.transform = `translate3d(0, ${(1 - k) * 9}%, 0) scale(1.03)`;
  });

  return (
    <footer ref={root} data-tone="dark" className="bg-night">
      <div aria-hidden="true" className="relative h-[74vw] max-h-[70svh] overflow-hidden bg-linear-to-b from-ink to-[#2c3a57]">
        <p ref={name} className="wide absolute inset-x-0 top-[2.5vw] text-center text-[13.4vw] leading-none font-[350] tracking-[-0.05em] whitespace-nowrap">
          {brand.name}
        </p>
        <img
          ref={towers}
          src="/images/skyline-1024.webp"
          srcSet="/images/skyline-1024.webp 1024w, /images/skyline-full.webp 1672w"
          sizes="100vw"
          width={1672}
          height={941}
          loading="lazy"
          alt=""
          className="absolute inset-x-0 top-[11vw] h-auto w-full brightness-[0.42] saturate-[0.85]"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-night to-transparent" />
      </div>
      <div className="gutter grid gap-10 pt-6 pb-14 lg:grid-cols-12 lg:gap-8 lg:pb-14">
        <div className="lg:col-span-5">
          <p className="text-lead">Global Business City, DMIC, Greater Noida</p>
          <nav aria-label="Footer" className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="link">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="space-y-4 text-[0.9375rem] text-mist lg:col-span-7">
          <p>This is an independent marketing and enquiry website. It is not the official website of Hero Homes or Hero Realty, whose names and marks belong to their owners.</p>
          <p>
            Images are digitally created illustrations, not photographs of the project. Sizes, amenities, prices and the proposed clubhouse can change.
            Nothing here is an offer or contract. Check the project’s registration at{' '}
            <a href="https://www.up-rera.in" rel="noopener" className="underline underline-offset-4 max-lg:py-3">
              up-rera.in
            </a>{' '}
            and rely only on the developer’s documents before you pay.
          </p>
        </div>
      </div>
    </footer>
  );
}
