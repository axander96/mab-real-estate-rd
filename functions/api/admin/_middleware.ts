import { createRemoteJWKSet, jwtVerify } from 'jose';
import { errorResponse, type Env } from '../_lib';

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    const origin = request.headers.get('Origin');
    if (origin !== new URL(request.url).origin) {
      return errorResponse('Origen de solicitud no permitido.', 403);
    }
  }

  const teamDomain = env.CF_ACCESS_TEAM_DOMAIN?.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const audience = env.CF_ACCESS_AUD?.trim();
  if (!teamDomain || !audience) {
    return errorResponse('La autenticación de Cloudflare Access no está configurada.', 503);
  }

  const assertion = request.headers.get('CF-Access-Jwt-Assertion');
  if (!assertion) return errorResponse('Autenticación requerida.', 401);

  try {
    const issuer = `https://${teamDomain}`;
    const keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    await jwtVerify(assertion, keys, { issuer, audience });
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Unable to reach Cloudflare Access keys', error);
      return errorResponse('No se pudo verificar la sesión con Cloudflare Access.', 503);
    }
    console.warn('Cloudflare Access assertion was rejected', error);
    return errorResponse('La sesión de Cloudflare Access no es válida.', 401);
  }

  return next();
};
