import { readPropertyRows, type Env } from './api/_lib';

const socialCrawlerPattern = /facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|slackbot|discordbot|telegrambot/i;
const propertyPathPattern = /^\/propiedades\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  if (request.method !== 'GET' || !socialCrawlerPattern.test(request.headers.get('user-agent') ?? '')) {
    return next();
  }

  const requestUrl = new URL(request.url);
  const slug = requestUrl.pathname.match(propertyPathPattern)?.[1];
  if (!slug) return next();

  try {
    const property = (await readPropertyRows(env.DB, 'published')).find((item) => item.slug === slug);
    if (!property) return next();

    const propertyUrl = new URL(`/propiedades/${encodeURIComponent(property.slug)}`, requestUrl.origin).toString();
    const imageUrl = new URL(property.image, requestUrl.origin).toString();
    const description = [property.type, property.location, property.province, property.description]
      .filter(Boolean)
      .join('. ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300);
    const title = `${property.title} | MAB REAL ESTATE RD`;
    const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${escapeHtml(propertyUrl)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="MAB REAL ESTATE RD">
    <meta property="og:url" content="${escapeHtml(propertyUrl)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:image" content="${escapeHtml(imageUrl)}">
    <meta property="og:image:alt" content="${escapeHtml(property.title)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
  </head>
  <body></body>
</html>`;

    return new Response(html, {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  } catch (error) {
    console.error(`Unable to generate the social preview for property ${slug}.`, error);
    return new Response('No se pudo generar la vista previa de la propiedad.', {
      status: 500,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
};
