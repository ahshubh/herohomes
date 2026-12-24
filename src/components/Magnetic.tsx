import type {PointerEvent, ReactNode} from 'react';

/** Leans a control a few pixels towards a mouse. Touch and reduced motion are left alone. */
export function Magnetic({children}: {children: ReactNode}) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.16;
    const y = (e.clientY - r.top - r.height / 2) * 0.24;
    (e.currentTarget.firstElementChild as HTMLElement).style.translate = `${x}px ${y}px`;
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    (e.currentTarget.firstElementChild as HTMLElement).style.translate = '';
  };
  return (
    <div onPointerMove={move} onPointerLeave={leave} className="[&>*]:transition-[translate,background-color,color] [&>*]:duration-300 [&>*]:ease-out">
      {children}
    </div>
  );
}
