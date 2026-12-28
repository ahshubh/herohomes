import {useRef} from 'react';
import {price, residences, sizeLabel} from '../content';
import {useScene} from '../lib/scroll';
import type {Ask} from './Enquiry';

export function Pricing({onAsk}: {onAsk: Ask}) {
  const figure = useRef<HTMLParagraphElement>(null);
  // The amount tightens from wide-set to normal as it crosses the screen.
  const root = useScene<HTMLElement>('travel', (p, {w}) => {
    figure.current!.style.transform = `translate3d(${(0.62 - p) * w * 0.12}px, 0, 0)`;
  });

  return (
    <section id="pricing" ref={root} data-tone="lamp" aria-labelledby="pricing-title" className="overflow-hidden bg-lamp pt-28 pb-24 text-night lg:pt-40 lg:pb-40">
      <div className="gutter">
        <dl className="mb-20 grid gap-10 border-b border-night pb-14 lg:mb-32 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-20">
          <div className="lg:col-span-8">
            <dt className="text-lead font-semibold">Pre-launch price</dt>
            <dd className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <span className="wide text-[clamp(4rem,12vw,15rem)] leading-[0.9] font-[350] tracking-[-0.06em]"><span className="mr-[0.06em]">₹</span>{price.preLaunch.slice(1)}</span>
              <span className="text-lead">per sq. ft.</span>
            </dd>
          </div>
          <div className="lg:col-span-4">
            <dt className="text-lead font-semibold">Stated launch price</dt>
            <dd className="mt-2 flex flex-wrap items-baseline gap-x-3">
              <span className="wide text-[clamp(2.25rem,4vw,5rem)] leading-none font-[350] tracking-[-0.05em]"><span className="mr-[0.06em]">₹</span>{price.launch.slice(1)}</span>
              <span>per sq. ft.</span>
            </dd>
            <dd className="mt-4 max-w-[36ch]">Prices are indicative and can change. A future price increase is not guaranteed.</dd>
          </div>
        </dl>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 id="pricing-title" className="wide text-title font-[350]">
              Hero Homes DMIC price list
            </h2>
            <p className="mt-6 max-w-[34ch] text-lead">Homes at Hero Homes DMIC start from an indicative {price.from}. Ask for the complete list to see the price of each home.</p>
            <a href="#enquiry" onClick={() => onAsk({interestedIn: 'Price List'})} className="btn mt-8 bg-night text-white hover:bg-clay max-sm:w-full">
              Request Complete Price List
            </a>
          </div>
          <table className="w-full self-start border-t border-night text-left lg:col-span-8">
            <thead className="max-sm:sr-only">
              <tr className="border-b border-night/30">
                <th scope="col" className="py-3 pr-4 font-normal">Apartment</th>
                <th scope="col" className="py-3 pr-4 font-normal">Size</th>
                <th scope="col" className="py-3 text-right font-normal">Price starts from</th>
              </tr>
            </thead>
            <tbody>
              {residences.map((r) => (
                <tr key={r.name} className="border-b border-night/30 transition-colors duration-300 hover:bg-night/8 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:py-4 sm:[&>*]:py-6">
                  <th scope="row" className="pr-4 text-[clamp(1.25rem,1.8vw,1.875rem)] leading-tight font-normal tracking-[-0.02em] max-sm:col-span-2">{r.name}</th>
                  <td className="pr-4 max-sm:pt-1">{sizeLabel(r)}</td>
                  <td className="text-right font-semibold whitespace-nowrap max-sm:pt-1">On request</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-24 border-t border-night pt-8 lg:mt-40">
          <h3 className="text-lead font-semibold">Priority EOI starts from</h3>
          <p ref={figure} className="wide mt-4 text-[clamp(3.25rem,13.2vw,17rem)] leading-[0.95] font-[350] tracking-[-0.06em] sm:whitespace-nowrap">
            ₹2–4 lakh
          </p>
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <p className="max-w-[36ch] text-lead lg:col-span-5">An Expression of Interest (EOI) registers your interest early. Have the amount for your apartment confirmed in writing.</p>
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="font-semibold">Before you pay, ask in writing for:</p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>the EOI amount for your apartment</li>
                <li>refund and cancellation terms</li>
                <li>the project’s UP RERA registration number</li>
              </ul>
              <a href="#enquiry" onClick={() => onAsk({interestedIn: 'Priority EOI'})} className="link mt-6 inline-block">
                Ask about Priority EOI
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
