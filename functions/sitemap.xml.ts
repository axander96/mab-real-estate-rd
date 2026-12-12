import type { Env } from './api/_lib';

const siteUrl = 'https://www.mabrealestaterd.com';
const publicPaths = [
  '/',
  '/propiedades',
  '/servicios',
  '/nosotros',
  '/asesores',
  '/contacto',
  '/privacidad',
  '/terminos',
  '/cookies',
];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const [properties, advisors] = await Promise.all([
      env.DB.prepare(
        "SELECT json_extract(data_json, '$.slug') AS slug FROM properties WHERE status = 'published'",
      ).all<{ slug: string | null }>(),
      env.DB.prepare(
        "SELECT slug FROM team_members WHERE role = 'advisor' AND active = 1",
      ).all<{ slug: string }>(),
    ]);

    const propertyPaths = properties.results.flatMap(({ slug }) => (
      typeof slug === 'string' && slugPattern.test(slug) ? [`/propiedades/${slug}`] : []
    ));
    const advisorPaths = advisors.results.flatMap(({ slug }) => (
      slugPattern.test(slug) ? [`/asesores/${slug}`] : []
    ));
    const urls = [...publicPaths, ...propertyPaths, ...advisorPaths]
      .map((path) => `  <url>\n    <loc>${escapeXml(`${siteUrl}${path}`)}</loc>\n  </url>`)
      .join('\n');
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

    return new Response(sitemap, {
      headers: {
        'Cache-Control': 'public, max-age=60',
        'Content-Type': 'application/xml; charset=utf-8',
      },
    });
  } catch (error) {
    console.error('Unable to generate the sitemap.', error);
    return new Response('No se pudo generar el sitemap.', {
      status: 500,
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }
};
