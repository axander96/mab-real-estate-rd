import { errorResponse, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, 'key'> = async ({ env, params }) => {
  const key = Array.isArray(params.key) ? params.key[0] : params.key;
  if (!key) return errorResponse('La imagen no existe.', 404);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(key)) {
    return errorResponse('La imagen no existe.', 404);
  }

  try {
    const object = await env.PROPERTY_IMAGES.get(key);
    if (!object) return errorResponse('La imagen no existe.', 404);
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('ETag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(object.body, { headers });
  } catch (error) {
    console.error('Unable to load property image from R2', error);
    return errorResponse('No se pudo cargar la imagen.', 500);
  }
};
