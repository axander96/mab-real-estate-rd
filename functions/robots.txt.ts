import type { Env } from './api/_lib';

const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  'Sitemap: https://www.mabrealestaterd.com/sitemap.xml',
  '',
].join('\n');

export const onRequestGet: PagesFunction<Env> = () => new Response(robotsTxt, {
  headers: {
    'Cache-Control': 'public, max-age=3600',
    'Content-Type': 'text/plain; charset=utf-8',
  },
});
