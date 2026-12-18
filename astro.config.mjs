// @ts-check
import { defineConfig } from 'astro/config';

// `site` comes from the SITE_URL environment variable at build time, e.g.
//   SITE_URL=https://www.example.com npm run build
// It turns on canonical/og:url/og:image tags and the schema url. Leave unset until the domain is chosen.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  // The CSS is small (~19 KB), so putting it in the page saves two
  // render-blocking requests before the first paint.
  build: { inlineStylesheets: 'always' },
  vite: {
    // The project lives in OneDrive, where native file events are unreliable;
    // polling keeps the dev server in sync with edits.
    server: { watch: { usePolling: true, interval: 300 } },
  },
});
