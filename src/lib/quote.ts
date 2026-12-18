// Input handling for the quote form. Pure functions, no DOM, so they can be unit tested.
//
// Nothing a visitor types is ever parsed as HTML: the page only writes it with
// textContent / textarea.value, and it leaves the page either URL-encoded inside an
// sms: link or as FormData sent to the optional form endpoint. Cleaning here is about
// keeping the message readable and bounded, and about refusing hidden characters.

export const LIMITS = {
  name: 80,
  phone: 25,
  location: 80,
  message: 1000,
} as const;

// C0/C1 control characters (except tab and newline, handled separately), plus
// zero-width and bidirectional-override characters that can disguise text.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

/** One-line field: strip hidden characters, collapse whitespace, trim, cap the length. */
export function cleanLine(value: unknown, max: number): string {
  return String(value ?? '')
    .normalize('NFC')
    .replace(CONTROL, '')
    .replace(INVISIBLE, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();
}

/** Multi-line field: same as cleanLine but keeps single line breaks (max one blank line). */
export function cleanText(value: unknown, max: number): string {
  return String(value ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL, '')
    .replace(INVISIBLE, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)
    .trim();
}

/** A phone number a person could call back: 7 to 15 digits, only phone punctuation. */
export function isValidPhone(value: string): boolean {
  if (!/^[\d\s().+-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export interface QuoteInput {
  name: string;
  phone: string;
  location: string;
  project: string;
  message: string;
}

/** Clean every field. The project must be one of the offered options, or it is dropped. */
export function cleanQuote(raw: Record<string, unknown>, projectOptions: readonly string[]): QuoteInput {
  const project = cleanLine(raw.project, 60);
  return {
    name: cleanLine(raw.name, LIMITS.name),
    phone: cleanLine(raw.phone, LIMITS.phone),
    location: cleanLine(raw.location, LIMITS.location),
    project: projectOptions.includes(project) ? project : '',
    message: cleanText(raw.message, LIMITS.message),
  };
}

export type QuoteField = keyof QuoteInput;

/** Which fields fail validation. Phone and location are only required when asked for. */
export function invalidFields(q: QuoteInput, opts: { needContact: boolean }): QuoteField[] {
  const bad: QuoteField[] = [];
  if (!q.name) bad.push('name');
  if (opts.needContact && !isValidPhone(q.phone)) bad.push('phone');
  else if (!opts.needContact && q.phone && !isValidPhone(q.phone)) bad.push('phone');
  if (opts.needContact && !q.location) bad.push('location');
  if (!q.project) bad.push('project');
  return bad;
}

/** The text message a visitor sends. Plain text only. */
export function buildQuoteMessage(q: QuoteInput): string {
  const lines = [`Hi Olmah, I'd like a quote.`, `Name: ${q.name}`];
  if (q.phone) lines.push(`Phone: ${q.phone}`);
  if (q.location) lines.push(`Location: ${q.location}`);
  if (q.project) lines.push(`Project: ${q.project}`);
  if (q.message) lines.push(`Details: ${q.message}`);
  return lines.join('\n');
}

/**
 * sms: link with the message filled in. The recipient must be a fixed E.164 number
 * (it comes from site data, never from the visitor), and the body is URL-encoded so
 * nothing typed can add parameters or change the recipient.
 * iOS/macOS expect `&body=`, other platforms `?body=`.
 */
export function smsHref(recipientE164: string, body: string, apple: boolean): string {
  if (!/^\+[1-9]\d{6,14}$/.test(recipientE164)) throw new Error('Invalid recipient number');
  return `sms:${recipientE164}${apple ? '&' : '?'}body=${encodeURIComponent(body)}`;
}

/** FormData for the optional endpoint, built from cleaned values only. */
export function toFormData(q: QuoteInput): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(q)) fd.append(k, v);
  return fd;
}
