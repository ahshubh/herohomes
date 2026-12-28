export type Enquiry = {
  customerName: string;
  mobileNumber: string;
  emailAddress: string;
  preferredConfiguration: string;
  budgetRange: string;
  interestedIn: string;
  consent: boolean;
};

export type Errors = Partial<Record<keyof Enquiry, string>>;

/** Reduces "+91 98765 43210", "098765-43210" and so on to ten digits. */
export function normaliseMobile(input: string): string {
  const digits = input.replace(/[\s().-]/g, '');
  return digits.replace(/^(?:\+91|0091|91(?=\d{10}$)|0(?=\d{10}$))/, '');
}

export function validate(e: Enquiry): Errors {
  const errors: Errors = {};
  if (e.customerName.trim().length < 2) errors.customerName = 'Enter your full name.';
  if (!/^[6-9]\d{9}$/.test(normaliseMobile(e.mobileNumber)))
    errors.mobileNumber = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.emailAddress.trim())) errors.emailAddress = 'Enter an email address like name@example.com.';
  if (!e.preferredConfiguration) errors.preferredConfiguration = 'Choose a configuration, or Not Decided.';
  if (!e.interestedIn) errors.interestedIn = 'Choose what you would like to receive.';
  if (!e.consent) errors.consent = 'Tick this box so we can contact you.';
  return errors;
}

const ENDPOINT = import.meta.env.VITE_LEAD_ENDPOINT as string;
const TIMEOUT_MS = 30_000;

// Whether this browser has already sent an enquiry, so the opening form can stay away.
// Storage is unavailable in some private windows. The form then simply opens again.
const SENT = 'enquiry-sent';
export function alreadySent(): boolean {
  try {
    return localStorage.getItem(SENT) === '1';
  } catch {
    return false;
  }
}
function rememberSent(): void {
  try {
    localStorage.setItem(SENT, '1');
  } catch {
    /* see above */
  }
}

/**
 * Resolves only when the server says the row was saved. Anything else throws:
 * network failure, a non-200, an HTML error page, or a reply without success: true.
 *
 * The field names are the ones the deployed script reads (apps-script/Code.gs).
 * The script itself fills in the date, project name and lead source.
 *
 * The body is JSON sent as text/plain on purpose. Apps Script cannot answer the
 * CORS preflight that application/json triggers; text/plain avoids it and the
 * response stays readable, so `no-cors` is never needed.
 */
export async function submitEnquiry(e: Enquiry, website: string): Promise<void> {
  if (website) throw new Error('Rejected'); // honeypot, always empty for people
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    redirect: 'follow',
    headers: {'Content-Type': 'text/plain;charset=utf-8'},
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      name: e.customerName.trim(),
      phone: normaliseMobile(e.mobileNumber),
      email: e.emailAddress.trim(),
      configuration: e.preferredConfiguration,
      budget: e.budgetRange.trim() || 'Not Decided',
    }),
  });
  if (!res.ok) throw new Error(`Lead endpoint returned ${res.status}`);
  const data: unknown = await res.json();
  if (typeof data === 'object' && data !== null && 'success' in data && data.success === true) return rememberSent();
  const reason = typeof data === 'object' && data !== null && 'message' in data ? String(data.message) : 'no reason given';
  throw new Error(`Lead endpoint did not confirm the save: ${reason}`);
}
