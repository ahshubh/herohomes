import {useEffect, useRef, useState, type FormEvent} from 'react';
import {alreadySent, submitEnquiry, validate, type Enquiry as Values, type Errors} from '../lib/enquiry';
import {lockScroll} from '../lib/scroll';
import {Field} from './Enquiry';

/**
 * The short enquiry form that opens with the website. It saves through the same
 * route as the full form at the end of the page. Close it with the cross, Escape
 * or, while it is still empty, a click outside. People who have already sent an
 * enquiry, or who follow a link straight to the full form, are not asked again.
 */
const DELAY_MS = 1200; // lets the opening picture arrive first
// The sheet has no column for "Interested in", so this only satisfies the shared validation.
const EMPTY: Values = {customerName: '', mobileNumber: '', emailAddress: '', preferredConfiguration: '', budgetRange: '', interestedIn: 'Price List', consent: false};

export function Welcome() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'saved' | 'failed'>('idle');
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (alreadySent() || window.location.hash === '#enquiry') return;
    const t = setTimeout(() => setOpen(true), DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    dialog.current!.showModal();
    title.current!.focus(); // not the first field, which would raise a phone's keyboard
    lockScroll(true);
    const page = document.documentElement.style;
    page.scrollbarGutter = 'stable';
    page.overflow = 'hidden';
    return () => {
      page.overflow = '';
      page.scrollbarGutter = '';
      lockScroll(false);
    };
  }, [open]);

  useEffect(() => {
    if (status === 'saved') title.current?.focus();
  }, [status]);

  if (!open) return null;

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({...s, [k]: v}));
    setErrors((e) => ({...e, [k]: undefined}));
  };
  const aria = (k: keyof Values) => ({
    id: `welcome-${k}`,
    name: k,
    'aria-invalid': Boolean(errors[k]),
    'aria-describedby': errors[k] ? `welcome-${k}-error` : undefined,
    required: true,
  });
  const close = () => dialog.current!.close();

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    const form = e.currentTarget;
    const found = validate(values);
    setErrors(found);
    const first = ['customerName', 'emailAddress', 'mobileNumber', 'preferredConfiguration', 'consent'].find((k) => found[k as keyof Values]);
    if (first) return document.getElementById(`welcome-${first}`)!.focus();
    busy.current = true;
    setStatus('sending');
    try {
      await submitEnquiry(values, String(new FormData(form).get('website') ?? ''));
      setStatus('saved');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    } finally {
      busy.current = false;
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-title"
      data-lenis-prevent
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && !values.customerName && !values.mobileNumber && !values.emailAddress && close()}
      className="welcome m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-[30rem] overflow-hidden bg-ink p-0 text-white lg:max-w-[62rem]"
    >
      <div className="relative grid max-h-[calc(100dvh-1.5rem)] lg:grid-cols-[5fr_6fr]">
        <div className="relative hidden overflow-hidden lg:block">
          <img src="/images/aerial-768.webp" alt="" width={768} height={914} className="welcome-picture absolute inset-0 size-full object-cover object-[70%_50%]" />
          <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/85 to-transparent px-7 pt-16 pb-6 text-sm">Illustrative image, not a photograph.</p>
        </div>

        <div className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain px-5 pt-5 pb-6 sm:px-9 sm:pt-9 sm:pb-9">
          {status === 'saved' ? (
            <div role="status" className="py-10 lg:py-28">
              <h2 ref={title} id="welcome-title" tabIndex={-1} className="wide text-3xl leading-tight tracking-[-0.03em] outline-none lg:text-4xl">
                Your enquiry has been saved.
              </h2>
              <p className="mt-4 text-mist">We will contact you on the mobile number or email address you gave.</p>
              <button type="button" onClick={close} className="btn mt-8 w-full bg-lamp text-night hover:bg-white">
                See the website
              </button>
            </div>
          ) : (
            <>
              <h2 ref={title} id="welcome-title" tabIndex={-1} className="wide pr-12 text-[1.625rem] leading-[1.1] font-[350] tracking-[-0.03em] outline-none sm:text-[2.125rem]">
                Get Hero Homes Global Business City details
              </h2>
              <form noValidate onSubmit={onSubmit} aria-labelledby="welcome-title" className="mt-5 grid gap-4 sm:mt-7 sm:gap-5 [&_.field]:min-h-11 [&_.field]:py-1.5 [&_.field]:text-[1.0625rem]">
                <Field id="welcome-customerName" label="Full name" error={errors.customerName}>
                  <input {...aria('customerName')} className="field" autoComplete="name" maxLength={100} value={values.customerName} onChange={(e) => set('customerName', e.target.value)} />
                </Field>
                <Field id="welcome-emailAddress" label="Email address" error={errors.emailAddress}>
                  <input {...aria('emailAddress')} className="field" type="email" autoComplete="email" maxLength={150} value={values.emailAddress} onChange={(e) => set('emailAddress', e.target.value)} />
                </Field>
                <Field id="welcome-mobileNumber" label="Mobile number" error={errors.mobileNumber}>
                  <input {...aria('mobileNumber')} className="field" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={values.mobileNumber} onChange={(e) => set('mobileNumber', e.target.value)} />
                </Field>
                <Field id="welcome-preferredConfiguration" label="Preferred configuration" error={errors.preferredConfiguration}>
                  <select {...aria('preferredConfiguration')} className="field" value={values.preferredConfiguration} onChange={(e) => set('preferredConfiguration', e.target.value)}>
                    <option value="" disabled>Choose one</option>
                    <option>2 BHK</option>
                    <option>3 BHK</option>
                    <option>Not Decided</option>
                  </select>
                </Field>
                <div aria-hidden="true" className="absolute -left-[9999px]">
                  <label>
                    Website <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <div>
                  <label htmlFor="welcome-consent" className="flex cursor-pointer gap-3 text-sm leading-snug">
                    <input {...aria('consent')} type="checkbox" className="size-5 shrink-0 accent-lamp" checked={values.consent} onChange={(e) => set('consent', e.target.checked)} />
                    <span>I agree that the independent enquiry service running this website may store these details and contact me by phone or email about this project.</span>
                  </label>
                  {errors.consent && (
                    <p id="welcome-consent-error" className="mt-1.5 text-[0.9375rem] text-[#ffab9f]">
                      {errors.consent}
                    </p>
                  )}
                </div>
                <button type="submit" aria-disabled={status === 'sending'} className="btn w-full bg-lamp text-night hover:bg-white aria-disabled:cursor-wait aria-disabled:bg-mist">
                  {status === 'sending' ? 'Saving your enquiry…' : 'Get Project Details'}
                </button>
                <div role="alert" className="empty:hidden">
                  {status === 'failed' && (
                    <p className="border border-[#ffab9f] p-4 text-[#ffd2cb]">
                      We could not confirm that your enquiry was saved. Your details are still in the form. Check your connection and submit again.
                    </p>
                  )}
                </div>
              </form>
            </>
          )}
        </div>

        <button type="button" onClick={close} aria-label="Close and see the website" className="absolute top-2 right-2 grid size-12 place-items-center bg-ink transition-colors hover:bg-white hover:text-night sm:top-4 sm:right-4">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
