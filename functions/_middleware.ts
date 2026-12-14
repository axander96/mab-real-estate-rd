import { readPropertyRows, type Env } from './api/_lib';

const socialCrawlerPattern = /facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|slackbot|discordbot|telegrambot/i;
const propertyPathPattern = /^\/propiedades\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;
const advisorPathPattern = /^\/asesores\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;
const canonicalSiteUrl = 'https://www.mabrealestaterd.com';
const staticPageMetadata: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'MAB REAL ESTATE RD | Soluciones inmobiliarias',
    description: 'Encuentra propiedades para comprar o alquilar en República Dominicana con la asesoría cercana de MAB REAL ESTATE RD.',
  },
  '/propiedades': {
    title: 'Propiedades en venta y alquiler | MAB REAL ESTATE RD',
    description: 'Explora propiedades en venta y alquiler en República Dominicana. Filtra por tipo, provincia, ubicación y precio.',
  },
  '/servicios': {
    title: 'Servicios inmobiliarios | MAB REAL ESTATE RD',
    description: 'Conoce los servicios de asesoría, administración y cuidado de propiedades de MAB REAL ESTATE RD.',
  },
  '/nosotros': {
    title: 'Sobre MAB Real Estate RD | Nuestra historia y equipo',
    description: 'Conoce la historia, misión y valores de MAB REAL ESTATE RD y nuestro acompañamiento inmobiliario en República Dominicana.',
  },
  '/asesores': {
    title: 'Asesores inmobiliarios | MAB REAL ESTATE RD',
    description: 'Conoce a los asesores inmobiliarios de MAB REAL ESTATE RD y encuentra acompañamiento para tu próxima propiedad.',
  },
  '/contacto': {
    title: 'Contacto | MAB REAL ESTATE RD',
    description: 'Contacta a MAB REAL ESTATE RD para recibir orientación sobre propiedades, compra, alquiler y servicios inmobiliarios.',
  },
  '/privacidad': {
    title: 'Política de privacidad | MAB REAL ESTATE RD',
    description: 'Consulta cómo MAB REAL ESTATE RD utiliza y protege la información enviada mediante sus formularios.',
  },
  '/terminos': {
    title: 'Términos y condiciones | MAB REAL ESTATE RD',
    description: 'Lee los términos y condiciones para utilizar el sitio web de MAB REAL ESTATE RD.',
  },
  '/cookies': {
    title: 'Política de cookies | MAB REAL ESTATE RD',
    description: 'Consulta la política de cookies y las opciones de privacidad del sitio web de MAB REAL ESTATE RD.',
  },
};
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://formsubmit.co",
  "script-src 'self' https://www.googletagmanager.com",
  "style-src 'self'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://formsubmit.co https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://stats.g.doubleclick.net",
  "frame-src 'self' https://www.googletagmanager.com",
  'upgrade-insecure-requests',
].join('; ');

function withSecurityHeaders(response: Response): Response {
  if (!response.headers.get('content-type')?.toLowerCase().includes('text/html')) return response;

  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', contentSecurityPolicy);
  headers.set('X-Frame-Options', 'DENY');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

async function pageMetadataFor(pathname: string, env: Env) {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const staticMetadata = staticPageMetadata[normalizedPath];
  if (staticMetadata) return staticMetadata;

  const propertySlug = normalizedPath.match(propertyPathPattern)?.[1];
  if (propertySlug) {
    const fallback = {
      title: 'Propiedad inmobiliaria | MAB REAL ESTATE RD',
      description: 'Conoce los detalles de esta propiedad publicada por MAB REAL ESTATE RD en República Dominicana.',
    };
    try {
      const property = await env.DB.prepare(
        `SELECT title,
          json_extract(data_json, '$.type') AS type,
          json_extract(data_json, '$.location') AS location,
          json_extract(data_json, '$.province') AS province,
          json_extract(data_json, '$.description') AS description
        FROM properties WHERE status = 'published' AND slug = ?`,
      ).bind(propertySlug).first<{
        title: string;
        type: string;
        location: string;
        province: string;
        description: string;
      }>();
      if (!property) return fallback;
      return {
        title: `${property.title} | MAB REAL ESTATE RD`,
        description: [property.type, property.location, property.province, property.description]
          .filter(Boolean)
          .join('. ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 300),
      };
    } catch (error) {
      console.error(`Unable to generate page metadata for property ${propertySlug}.`, error);
      return fallback;
    }
  }

  const advisorSlug = normalizedPath.match(advisorPathPattern)?.[1];
  if (advisorSlug) {
    const fallback = {
      title: 'Asesor inmobiliario | MAB REAL ESTATE RD',
      description: 'Conoce a los asesores inmobiliarios de MAB REAL ESTATE RD.',
    };
    try {
      const advisor = await env.DB.prepare(
        "SELECT name, specialty, bio FROM team_members WHERE role = 'advisor' AND active = 1 AND slug = ?",
      ).bind(advisorSlug).first<{ name: string; specialty: string; bio: string }>();
      if (!advisor) return fallback;
      return {
        title: `${advisor.name} | Asesor inmobiliario MAB REAL ESTATE RD`,
        description: [advisor.specialty, advisor.bio].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim().slice(0, 300),
      };
    } catch (error) {
      console.error(`Unable to generate page metadata for advisor ${advisorSlug}.`, error);
      return fallback;
    }
  }

  return null;
}

async function withPageMetadata(response: Response, requestUrl: URL, env: Env): Promise<Response> {
  if (!response.headers.get('content-type')?.toLowerCase().includes('text/html')) return response;
  const metadata = await pageMetadataFor(requestUrl.pathname, env);
  if (!metadata) return response;

  const canonicalUrl = new URL(requestUrl.pathname.replace(/\/+$/, '') || '/', canonicalSiteUrl).toString();
  const title = escapeHtml(metadata.title);
  const description = escapeHtml(metadata.description);
  const canonical = escapeHtml(canonicalUrl);
  let html = await response.text();
  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`)
    .replace(/<link rel="canonical" href="[^"]+"\s*\/>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:url" content="[^"]+"\s*\/>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta property="og:title" content="[^"]+"\s*\/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]+"\s*\/>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta name="twitter:title" content="[^"]+"\s*\/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta name="twitter:description" content="[^"]+"\s*\/>/, `<meta name="twitter:description" content="${description}" />`);

  const headers = new Headers(response.headers);
  headers.delete('Content-Length');
  headers.delete('Content-Encoding');
  headers.delete('ETag');
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  if (request.method !== 'GET') {
    return withSecurityHeaders(await next());
  }

  const requestUrl = new URL(request.url);
  const propertySlug = requestUrl.pathname.match(propertyPathPattern)?.[1];
  if (propertySlug && socialCrawlerPattern.test(request.headers.get('user-agent') ?? '')) {
    try {
      const property = (await readPropertyRows(env.DB, 'published')).find((item) => item.slug === propertySlug);
      if (property) {
        const propertyUrl = new URL(`/propiedades/${encodeURIComponent(property.slug)}`, canonicalSiteUrl).toString();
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

        return withSecurityHeaders(new Response(html, {
          headers: {
            'Cache-Control': 'no-store',
            'Content-Type': 'text/html; charset=utf-8',
          },
        }));
      }
    } catch (error) {
      console.error(`Unable to generate the social preview for property ${propertySlug}.`, error);
      return new Response('No se pudo generar la vista previa de la propiedad.', {
        status: 500,
        headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  const response = await withPageMetadata(await next(), requestUrl, env);
  return withSecurityHeaders(response);
};
