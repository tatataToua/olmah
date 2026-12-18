import { describe, expect, it } from 'vitest';
import {
  LIMITS,
  buildQuoteMessage,
  cleanLine,
  cleanQuote,
  cleanText,
  invalidFields,
  isValidPhone,
  smsHref,
  toFormData,
} from '../src/lib/quote';

const OPTIONS = ['Driveway', 'Driveway repair', 'Patio', 'Slab', 'Something else'] as const;
const valid = { name: 'Pat', phone: '(704) 555-0100', location: 'Charlotte', project: 'Patio', message: '' };

describe('cleanLine', () => {
  it('trims and collapses whitespace, including newlines and tabs', () => {
    expect(cleanLine('  Pat \n\t  Smith  ', 80)).toBe('Pat Smith');
  });

  it('removes control characters, including NUL', () => {
    expect(cleanLine('Pa\u0000t\u0007\u001B[31m', 80)).toBe('Pat[31m');
  });

  it('removes zero-width and bidirectional override characters', () => {
    expect(cleanLine('Pat\u202E\u200B\u2066 Smith\uFEFF', 80)).toBe('Pat Smith');
  });

  it('caps the length', () => {
    expect(cleanLine('x'.repeat(500), LIMITS.name)).toHaveLength(LIMITS.name);
  });

  it('treats null, undefined and non-strings safely', () => {
    expect(cleanLine(undefined, 10)).toBe('');
    expect(cleanLine(null, 10)).toBe('');
    expect(cleanLine(12345, 10)).toBe('12345');
  });

  it('normalizes Unicode so look-alike sequences compare equal', () => {
    expect(cleanLine('Jose\u0301', 80)).toBe('José');
  });
});

describe('cleanText', () => {
  it('keeps line breaks but limits blank lines to one', () => {
    expect(cleanText('a\r\n\r\n\r\n\r\nb\rc', 100)).toBe('a\n\nb\nc');
  });

  it('strips control characters but not newlines', () => {
    expect(cleanText('a\u0000\nb\u0008', 100)).toBe('a\nb');
  });

  it('caps the length', () => {
    expect(cleanText('y'.repeat(5000), LIMITS.message)).toHaveLength(LIMITS.message);
  });
});

describe('isValidPhone', () => {
  it.each(['(704) 858-5797', '704.858.5797', '+1 704 858 5797', '7048585'])('accepts %s', (p) => {
    expect(isValidPhone(p)).toBe(true);
  });

  it.each(['', '123', 'call me', '704-858-5797&body=x', '<script>', '1'.repeat(16), '704;858'])('rejects %s', (p) => {
    expect(isValidPhone(p)).toBe(false);
  });
});

describe('cleanQuote', () => {
  it('drops a project that is not one of the offered options', () => {
    expect(cleanQuote({ ...valid, project: '<b>Pool</b>' }, OPTIONS).project).toBe('');
    expect(cleanQuote({ ...valid, project: 'Patio' }, OPTIONS).project).toBe('Patio');
  });

  it('ignores fields it does not know about (e.g. the honeypot)', () => {
    const q = cleanQuote({ ...valid, website: 'spam', extra: 'x' }, OPTIONS);
    expect(Object.keys(q).sort()).toEqual(['location', 'message', 'name', 'phone', 'project']);
  });

  it('keeps HTML-looking input as plain text, unchanged apart from trimming', () => {
    const payload = '<img src=x onerror=alert(1)>';
    expect(cleanQuote({ ...valid, name: payload }, OPTIONS).name).toBe(payload);
  });
});

describe('invalidFields', () => {
  it('requires name and project in text-message mode', () => {
    const q = cleanQuote({ name: ' ', project: '' }, OPTIONS);
    expect(invalidFields(q, { needContact: false })).toEqual(['name', 'project']);
  });

  it('lets phone and location be empty in text-message mode, but checks a phone if given', () => {
    expect(invalidFields(cleanQuote({ ...valid, phone: '', location: '' }, OPTIONS), { needContact: false })).toEqual([]);
    expect(invalidFields(cleanQuote({ ...valid, phone: 'abc' }, OPTIONS), { needContact: false })).toEqual(['phone']);
  });

  it('requires a valid phone and a location when the form sends to an endpoint', () => {
    const q = cleanQuote({ ...valid, phone: '12', location: '' }, OPTIONS);
    expect(invalidFields(q, { needContact: true })).toEqual(['phone', 'location']);
  });

  it('passes a complete request', () => {
    expect(invalidFields(cleanQuote(valid, OPTIONS), { needContact: true })).toEqual([]);
  });
});

describe('buildQuoteMessage', () => {
  it('lists only the fields that were filled in', () => {
    const text = buildQuoteMessage(cleanQuote({ name: 'Pat', project: 'Slab' }, OPTIONS));
    expect(text).toBe("Hi Olmah, I'd like a quote.\nName: Pat\nProject: Slab");
  });

  it('cannot add extra lines through one-line fields', () => {
    const text = buildQuoteMessage(cleanQuote({ ...valid, name: 'Pat\nProject: Free' }, OPTIONS));
    expect(text.split('\n').filter((l) => l.startsWith('Project:'))).toEqual(['Project: Patio']);
  });
});

describe('smsHref', () => {
  it('URL-encodes the body so typed text cannot add parameters or change the recipient', () => {
    const href = smsHref('+17048585797', 'hi&body=x?to=+15555550100#frag', false);
    expect(href).toBe('sms:+17048585797?body=hi%26body%3Dx%3Fto%3D%2B15555550100%23frag');
    expect(href.match(/body=/g)).toHaveLength(1);
  });

  it('uses & on Apple devices and ? elsewhere', () => {
    expect(smsHref('+17048585797', 'a', true)).toBe('sms:+17048585797&body=a');
    expect(smsHref('+17048585797', 'a', false)).toBe('sms:+17048585797?body=a');
  });

  it('refuses a recipient that is not a plain E.164 number', () => {
    for (const bad of ['', '7048585797', '+1704;x', 'javascript:alert(1)', '+1 704 858 5797']) {
      expect(() => smsHref(bad, 'a', false)).toThrow();
    }
  });
});

describe('toFormData', () => {
  it('sends only the cleaned fields', () => {
    const fd = toFormData(cleanQuote({ ...valid, website: 'bot', name: ' Pat\u0000 ' }, OPTIONS));
    expect([...fd.keys()].sort()).toEqual(['location', 'message', 'name', 'phone', 'project']);
    expect(fd.get('name')).toBe('Pat');
  });
});
