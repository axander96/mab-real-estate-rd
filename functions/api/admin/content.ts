import { errorResponse, json, parseSiteContent, readSiteContent, type AdminContextData, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede gestionar el contenido del sitio.', 403);
  try {
    return json(await readSiteContent(env.DB));
  } catch (error) {
    console.error('Unable to load site content', error);
    return errorResponse('No se pudo cargar el contenido del sitio.', 500);
  }
};

export const onRequestPut: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede editar el contenido del sitio.', 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  const content = parseSiteContent(body);
  if (!content) return errorResponse('Revisa los campos y formatos del contenido.', 400);

  try {
    await env.DB.prepare(
      'INSERT INTO site_content (id, content_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET content_json = excluded.content_json, updated_at = excluded.updated_at',
    ).bind('global', JSON.stringify(content), new Date().toISOString()).run();
    return json(content);
  } catch (error) {
    console.error('Unable to save site content', error);
    return errorResponse('No se pudo guardar el contenido del sitio.', 500);
  }
};
