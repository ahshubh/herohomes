import {useEffect, useState} from 'react';
import {Amenities} from './components/Amenities';
import {Clubhouse} from './components/Clubhouse';
import {Details} from './components/Details';
import {Enquiry, type Prefill} from './components/Enquiry';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {Hero} from './components/Hero';
import {Location} from './components/Location';
import {Pricing} from './components/Pricing';
import {Residences} from './components/Residences';
import {Scale} from './components/Scale';
import {WhatsApp} from './components/WhatsApp';
import {STILL, startScroll} from './lib/scroll';

export default function App() {
  const [prefill, setPrefill] = useState<Prefill>({});
  useEffect(startScroll, []);

  // Turning a phone swaps scenes for the plain page, so they start afresh. The form keeps what was typed.
  const [still, setStill] = useState(() => typeof window !== 'undefined' && window.matchMedia(STILL).matches);
  useEffect(() => {
    const mq = window.matchMedia(STILL);
    const onChange = () => setStill(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const mode = still ? 'still' : 'moving';

  return (
    <>
      <a href="#main" className="btn fixed top-2 left-2 z-[60] -translate-y-20 bg-white text-night focus:translate-y-0">
        Skip to content
      </a>
      <Header key={`header-${mode}`} />
      <main id="main">
        <Hero key={`hero-${mode}`} onAsk={setPrefill} />
        <Clubhouse key={`clubhouse-${mode}`} />
        <Amenities />
        <Residences onAsk={setPrefill} />
        <Details key={`details-${mode}`} />
        <Location key={`location-${mode}`} />
        <Scale key={`scale-${mode}`} />
        <Pricing key={`pricing-${mode}`} onAsk={setPrefill} />
        <Enquiry prefill={prefill} />
      </main>
      <Footer key={`footer-${mode}`} />
      <WhatsApp />
    </>
  );
}
