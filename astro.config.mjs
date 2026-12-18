// @ts-check
import { defineConfig } from 'astro/config';

// Build-time settings, all optional:
//   SITE_URL   full origin, e.g. https://www.example.com  (canonical, og:url, og:image, schema url)
//   BASE_PATH  sub-path when hosted below the root, e.g. /olmah for user.github.io/olmah/
//   FORM_ORIGIN origin of the quote-form endpoint, if one is set in src/data/site.ts,
//              so the content security policy allows the form to send to it.
const formOrigin = process.env.FORM_ORIGIN || '';

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  // The CSS is small (~19 KB), so putting it in the page saves render-blocking requests.
  build: { inlineStylesheets: 'always' },
  // No Markdown code blocks on this site; Shiki's inline styles would conflict with the CSP.
  markdown: { syntaxHighlight: false },
  security: {
    // Content Security Policy, emitted as a <meta> tag on every page. Astro adds a
    // sha256 hash for each of the site's own scripts and styles, so only those run:
    // an injected <script> or inline event handler is blocked by the browser.
    // frame-ancestors can't be set from a <meta> tag; it is in public/_headers.
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        `connect-src 'self'${formOrigin ? ` ${formOrigin}` : ''}`,
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-src 'none'",
        "worker-src 'none'",
        "manifest-src 'self'",
        'upgrade-insecure-requests',
      ],
    },
  },
  vite: {
    // The project lives in OneDrive, where native file events are unreliable;
    // polling keeps the dev server in sync with edits.
    server: { watch: { usePolling: true, interval: 300 } },
  },
});
