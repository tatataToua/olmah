import type { APIRoute } from 'astro';

// Single-page site: no sitemap needed. Add @astrojs/sitemap and a Sitemap line if pages are added.
export const GET: APIRoute = () =>
  new Response('User-agent: *\nAllow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
