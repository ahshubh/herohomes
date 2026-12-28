import {useEffect, useRef, useState, type FormEvent, type ReactNode} from 'react';
import {interests, type Interest} from '../content';
import {submitEnquiry, validate, type Enquiry as Values, type Errors} from '../lib/enquiry';

export type Prefill = {preferredConfiguration?: '2 BHK' | '3 BHK'; interestedIn?: Interest};
export type Ask = (p: Prefill) => void;

const EMPTY: Values = {customerName: '', mobileNumber: '', emailAddress: '', preferredConfiguration: '', budgetRange: '', interestedIn: '', consent: false};
type Status = 'idle' | 'sending' | 'saved' | 'failed';

export function Field({id, label, error, hint, children}: {id: string; label: string; error?: string; hint?: string; children: ReactNode}) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-mist">
        {label}
        {hint && <span className="font-normal"> {hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[0.9375rem] text-[#ffab9f]">
          {error}
        </p>
      )}
    </div>
  );
}

export function Enquiry({prefill}: {prefill: Prefill}) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const busy = useRef(false); // state updates too late to stop a fast double click
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => setValues((v) => ({...v, ...prefill})), [prefill]);
  useEffect(() => {
    if (status === 'saved') done.current?.focus();
  }, [status]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({...v, [key]: value}));
    setErrors((e) => ({...e, [key]: undefined}));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current!.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }
    busy.current = true;
    setStatus('sending');
    try {
      const website = String(new FormData(e.currentTarget).get('website') ?? '');
      await submitEnquiry(values, website);
      setStatus('saved');
    } catch (err) {
      console.error(err);
      setStatus('failed');
    } finally {
      busy.current = false;
    }
  };

  const aria = (key: keyof Values) => ({
    id: key,
    name: key,
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  });

  return (
    <section id="enquiry" aria-labelledby="enquiry-title" data-tone="dark" className="bg-ink pt-28 pb-16 lg:pt-48 lg:pb-24">
      <div className="gutter grid gap-14 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5 lg:pr-8">
          <h2 id="enquiry-title" className="wide text-title font-[350]">
            Ask for a closer look
          </h2>
          <p className="mt-6 max-w-[40ch] text-lead text-mist">Ask for prices, apartment details or a site visit, and we will contact you.</p>
        </div>

        {status === 'saved' ? (
          <div role="status" className="self-start border-t border-lamp pt-8 lg:col-span-6 lg:col-start-7">
            <h3 ref={done} tabIndex={-1} className="wide text-4xl leading-tight tracking-[-0.03em] outline-none">
              Your enquiry has been saved.
            </h3>
            <p className="mt-4 text-mist">We will contact you on the mobile number or email address you gave.</p>
            <button
              type="button"
              className="link mt-6 py-1"
              onClick={() => {
                setValues(EMPTY);
                setStatus('idle');
              }}
            >
              Send another enquiry
            </button>
          </div>
        ) : (
          <form ref={form} noValidate onSubmit={onSubmit} aria-labelledby="enquiry-title" className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            <div className="sm:col-span-2">
              <Field id="customerName" label="Full name" error={errors.customerName}>
                <input {...aria('customerName')} className="field" autoComplete="name" maxLength={100} value={values.customerName} onChange={(e) => set('customerName', e.target.value)} />
              </Field>
            </div>
            <Field id="mobileNumber" label="Mobile number" error={errors.mobileNumber}>
              <input {...aria('mobileNumber')} className="field" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={values.mobileNumber} onChange={(e) => set('mobileNumber', e.target.value)} />
            </Field>
            <Field id="emailAddress" label="Email address" error={errors.emailAddress}>
              <input {...aria('emailAddress')} className="field" type="email" autoComplete="email" maxLength={150} value={values.emailAddress} onChange={(e) => set('emailAddress', e.target.value)} />
            </Field>
            <Field id="preferredConfiguration" label="Preferred configuration" error={errors.preferredConfiguration}>
              <select {...aria('preferredConfiguration')} className="field" value={values.preferredConfiguration} onChange={(e) => set('preferredConfiguration', e.target.value)}>
                <option value="" disabled>Choose one</option>
                <option>2 BHK</option>
                <option>3 BHK</option>
                <option>Not Decided</option>
              </select>
            </Field>
            <Field id="interestedIn" label="Interested in" error={errors.interestedIn}>
              <select {...aria('interestedIn')} className="field" value={values.interestedIn} onChange={(e) => set('interestedIn', e.target.value)}>
                <option value="" disabled>Choose one</option>
                {interests.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </Field>
            {/* No verified prices exist yet, so visitors state a budget instead of picking from invented bands. */}
            <div className="sm:col-span-2">
              <Field id="budgetRange" label="Budget range" hint="(leave blank if not decided)">
                <input {...aria('budgetRange')} className="field" maxLength={60} value={values.budgetRange} onChange={(e) => set('budgetRange', e.target.value)} />
              </Field>
            </div>
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <label>
                Website <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="consent" className="flex cursor-pointer gap-3">
                <input {...aria('consent')} type="checkbox" className="mt-1 size-5 shrink-0 accent-lamp" checked={values.consent} onChange={(e) => set('consent', e.target.checked)} />
                <span>I agree that the independent enquiry service running this website may store these details and contact me by phone or email about this project.</span>
              </label>
              {errors.consent && (
                <p id="consent-error" className="mt-1.5 text-[0.9375rem] text-[#ffab9f]">
                  {errors.consent}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <button type="submit" aria-disabled={status === 'sending'} className="btn w-full bg-lamp text-night hover:bg-white aria-disabled:cursor-wait aria-disabled:bg-mist sm:w-auto sm:min-w-72">
                {status === 'sending' ? 'Saving your enquiry…' : 'Submit Enquiry'}
              </button>
              <div role="alert">
                {status === 'failed' && (
                  <p className="mt-5 border border-[#ffab9f] p-4 text-[#ffd2cb]">
                    We could not confirm that your enquiry was saved. Your details are still in the form. Check your connection and submit again.
                  </p>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
