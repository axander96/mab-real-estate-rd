import { createRemoteJWKSet, jwtVerify } from 'jose';
import { errorResponse, type AdminContextData, type Env } from '../_lib';

export const onRequest: PagesFunction<Env, string, AdminContextData> = async (context) => {
  const { request, env } = context;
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

  let email: string;
  try {
    const issuer = `https://${teamDomain}`;
    const keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(assertion, keys, { issuer, audience });
    if (typeof payload.email !== 'string' || !payload.email.trim()) {
      return errorResponse('La sesión no contiene un correo verificado.', 401);
    }
    email = payload.email.trim().toLowerCase();
  } catch (error) {
    if (error instanceof TypeError) {
      console.error('Unable to reach Cloudflare Access keys', error);
      return errorResponse('No se pudo verificar la sesión con Cloudflare Access.', 503);
    }
    console.warn('Cloudflare Access assertion was rejected', error);
    return errorResponse('La sesión de Cloudflare Access no es válida.', 401);
  }

  try {
    const member = await env.DB.prepare(
      'SELECT email, name, role, image, bio, can_edit_photo, can_edit_bio FROM team_members WHERE email = ? COLLATE NOCASE AND active = 1',
    ).bind(email).first<{ email: string; name: string; role: 'admin' | 'advisor'; image: string; bio: string; can_edit_photo: number; can_edit_bio: number }>();
    if (!member) return errorResponse('Tu correo no tiene acceso activo al panel.', 403);
    context.data.identity = {
      email: member.email.toLowerCase(),
      name: member.name,
      role: member.role,
      ...(member.image ? { image: member.image } : {}),
      ...(member.role === 'advisor' ? { bio: member.bio } : {}),
      canEditPhoto: member.role === 'advisor' && member.can_edit_photo === 1,
      canEditBio: member.role === 'advisor' && member.can_edit_bio === 1,
    };
  } catch (error) {
    console.error('Unable to resolve the authenticated team member', error);
    return errorResponse('No se pudo comprobar el permiso del usuario.', 503);
  }

  return context.next();
};
