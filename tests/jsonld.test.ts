import { describe, expect, it } from 'vitest';
import { jsonLd } from '../src/lib/jsonld';

describe('jsonLd', () => {
  it('cannot close the surrounding <script> block or open HTML', () => {
    const out = jsonLd({ name: '</script><script>alert(1)</script>', note: '<!-- & -->' });
    expect(out).not.toMatch(/[<>&]/);
  });

  it('round-trips to the same data', () => {
    const data = { a: '</script>', b: 'x & y', c: 'line\u2028sep', n: 5, list: [1, '<b>'] };
    expect(JSON.parse(jsonLd(data))).toEqual(data);
  });
});
