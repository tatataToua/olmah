// Checks the built site in dist/ (run `npm run build` first; `npm test` does).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';
import { beforeAll, describe, expect, it } from 'vitest';
import { LIMITS } from '../src/lib/quote';
import { projectOptions as PROJECT_OPTIONS } from '../src/data/options';

const DIST = join(import.meta.dirname, '..', 'dist');

const pages: Record<string, HTMLElement> = {};
const raw: Record<string, string> = {};

beforeAll(() => {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('dist/ is missing: run `npm run build` first');
  for (const file of ['index.html', '404.html']) {
    raw[file] = readFileSync(join(DIST, file), 'utf8');
    pages[file] = parse(raw[file], { comment: false });
  }
});

const csp = (page: HTMLElement) =>
  page.querySelector('meta[http-equiv="content-security-policy"]')?.getAttribute('content') ?? '';
const directive = (policy: string, name: string) =>
  policy.split(';').map((d) => d.trim()).find((d) => d.startsWith(`${name} `)) ?? '';
const sha256 = (text: string) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe.each(['index.html', '404.html'])('%s: content security policy', (file) => {
  it('has a CSP meta tag with safe defaults', () => {
    const policy = csp(pages[file]);
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
  });

  it('never allows unsafe-inline or unsafe-eval', () => {
    expect(csp(pages[file])).not.toMatch(/unsafe-inline|unsafe-eval|unsafe-hashes/);
  });

  it('allows every inline script and style by hash (so nothing else can run)', () => {
    const policy = csp(pages[file]);
    const scriptSrc = directive(policy, 'script-src');
    const styleSrc = directive(policy, 'style-src');
    const inlineScripts = pages[file]
      .querySelectorAll('script')
      .filter((s) => !s.getAttribute('src') && s.getAttribute('type') !== 'application/ld+json');
    if (file === 'index.html') expect(inlineScripts.length).toBeGreaterThan(0);
    for (const s of inlineScripts) expect(scriptSrc).toContain(sha256(s.rawText));
    for (const s of pages[file].querySelectorAll('style')) expect(styleSrc).toContain(sha256(s.rawText));
  });
});

describe.each(['index.html', '404.html'])('%s: injection-prone markup', (file) => {
  it('has no inline event handler attributes (onclick=, onerror=, ...)', () => {
    const offenders = pages[file].querySelectorAll('*').filter((el) =>
      Object.keys(el.attributes).some((a) => /^on/i.test(a)),
    );
    expect(offenders.map((el) => el.tagName)).toEqual([]);
  });

  it('has no inline style attributes (blocked by the CSP)', () => {
    expect(pages[file].querySelectorAll('[style]')).toHaveLength(0);
  });

  it('has no javascript: or data: links', () => {
    const hrefs = pages[file].querySelectorAll('[href],[src],[action]').map(
      (el) => el.getAttribute('href') ?? el.getAttribute('src') ?? el.getAttribute('action') ?? '',
    );
    expect(hrefs.filter((h) => /^\s*(javascript|data|vbscript):/i.test(h))).toEqual([]);
  });

  it('opens new tabs only with rel="noopener noreferrer"', () => {
    for (const a of pages[file].querySelectorAll('a[target="_blank"]')) {
      const rel = a.getAttribute('rel') ?? '';
      expect(rel).toContain('noopener');
      expect(rel).toContain('noreferrer');
    }
  });

  it('uses https for every external link', () => {
    const external = pages[file]
      .querySelectorAll('a[href]')
      .map((a) => a.getAttribute('href')!)
      .filter((h) => /^[a-z]+:\/\//i.test(h));
    expect(external.filter((h) => !h.startsWith('https://'))).toEqual([]);
  });

  it('has structured data that parses and cannot break out of its <script>', () => {
    for (const s of pages[file].querySelectorAll('script[type="application/ld+json"]')) {
      expect(s.rawText).not.toMatch(/<\/?script|<!--/i);
      expect(() => JSON.parse(s.rawText)).not.toThrow();
    }
  });
});

describe('index.html: quote form', () => {
  const form = () => pages['index.html'].querySelector('form.quote-form')!;

  it('exists', () => expect(form()).toBeTruthy());

  it('caps the length of every free-text field', () => {
    const expected: Record<string, number> = {
      'q-name': LIMITS.name, 'q-phone': LIMITS.phone, 'q-where': LIMITS.location, 'q-msg': LIMITS.message,
    };
    for (const [id, max] of Object.entries(expected)) {
      expect(form().querySelector(`#${id}`)?.getAttribute('maxlength'), id).toBe(String(max));
    }
  });

  it('labels every visible field', () => {
    const fields = form().querySelectorAll('input, select, textarea').filter((f) => f.getAttribute('type') !== 'hidden');
    for (const f of fields) {
      const id = f.getAttribute('id');
      expect(id, 'field without id').toBeTruthy();
      expect(form().querySelector(`label[for="${id}"]`), `label for ${id}`).toBeTruthy();
    }
  });

  it('offers exactly the allowed project options', () => {
    const opts = form().querySelectorAll('#q-type option').map((o) => o.text.trim()).filter((t) => t !== 'Choose one');
    expect(opts).toEqual(PROJECT_OPTIONS);
  });

  it('has a honeypot field hidden from people and screen readers', () => {
    const hp = form().querySelector('#q-website');
    expect(hp?.getAttribute('tabindex')).toBe('-1');
    expect(hp?.getAttribute('autocomplete')).toBe('off');
    expect(hp?.closest('[aria-hidden="true"]')).toBeTruthy();
  });

  it('only sends to an endpoint the CSP allows', () => {
    const endpoint = form().getAttribute('data-endpoint');
    if (!endpoint) return; // text-message mode: nothing is sent from the page
    const origin = new URL(endpoint).origin;
    expect(origin.startsWith('https://')).toBe(true);
    expect(directive(csp(pages['index.html']), 'connect-src')).toContain(origin);
  });
});

describe('index.html: structure and accessibility', () => {
  const page = () => pages['index.html'];

  it('has one h1 and a lang attribute', () => {
    expect(page().querySelectorAll('h1')).toHaveLength(1);
    expect(page().querySelector('html')?.getAttribute('lang')).toBe('en');
  });

  it('has unique ids', () => {
    const ids = page().querySelectorAll('[id]').map((el) => el.getAttribute('id'));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('has a target for every in-page link', () => {
    const targets = page()
      .querySelectorAll('a[href*="#"]')
      .map((a) => a.getAttribute('href')!.split('#')[1])
      .filter(Boolean);
    for (const id of targets) expect(page().querySelector(`#${id}`), `#${id}`).toBeTruthy();
  });

  it('gives every image alt text and dimensions (no layout shift)', () => {
    for (const img of page().querySelectorAll('img')) {
      if (img.classList.contains('lightbox-img')) continue; // filled in when a photo is opened
      expect(img.hasAttribute('alt'), img.getAttribute('src') ?? '').toBe(true);
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
    }
  });

  it('labels every button', () => {
    for (const b of page().querySelectorAll('button')) {
      expect(b.text.trim() || b.getAttribute('aria-label'), b.toString().slice(0, 80)).toBeTruthy();
    }
  });

  it('has a title and meta description', () => {
    expect(page().querySelector('title')?.text.trim()).toBeTruthy();
    expect(page().querySelector('meta[name="description"]')?.getAttribute('content')).toBeTruthy();
  });
});

describe('404.html', () => {
  it('is kept out of search results', () => {
    expect(pages['404.html'].querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
  });
});

describe('deploy files', () => {
  it('ships security headers for hosts that read _headers', () => {
    const headers = readFileSync(join(DIST, '_headers'), 'utf8');
    for (const h of ["frame-ancestors 'none'", 'X-Content-Type-Options: nosniff', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security']) {
      expect(headers).toContain(h);
    }
  });

  it('ships robots.txt', () => {
    expect(readFileSync(join(DIST, 'robots.txt'), 'utf8')).toMatch(/User-agent/);
  });

  it('contains no source maps or secrets-looking strings', () => {
    const files = walk(DIST);
    expect(files.filter((f) => f.endsWith('.map'))).toEqual([]);
    const text = files.filter((f) => /\.(html|js|css|txt|json)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(text).not.toMatch(/(api[_-]?key|secret|password|token)\s*[:=]\s*['"][^'"]{8,}/i);
    expect(text).not.toMatch(/-----BEGIN [A-Z ]*PRIVATE KEY-----/);
  });

  it('keeps the page light: HTML under 120 KB, no image over 400 KB', () => {
    expect(Buffer.byteLength(raw['index.html'])).toBeLessThan(120 * 1024);
    const big = walk(DIST).filter((f) => /\.(webp|jpe?g|png|avif)$/.test(f) && statSync(f).size > 400 * 1024);
    expect(big).toEqual([]);
  });
});
