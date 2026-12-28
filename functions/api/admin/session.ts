import { errorResponse, isRecord, json, type AdminContextData, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = ({ data }) => json(data.identity);

export const onRequestPatch: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  if (data.identity.role !== 'advisor' || !data.identity.canEditPhoto) {
    return errorResponse('No tienes permiso para cambiar tu foto de perfil.', 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  if (!isRecord(body) || typeof body.image !== 'string') {
    return errorResponse('Selecciona una imagen válida.', 400);
  }
  const image = body.image.trim();
  if (
    image.length > 2048
    || (image && !image.startsWith('/api/media/') && !/^https:\/\//i.test(image))
  ) return errorResponse('Selecciona una imagen válida.', 400);

  try {
    const result = await env.DB.prepare(
      "UPDATE team_members SET image = ?, updated_at = ? WHERE email = ? COLLATE NOCASE AND role = 'advisor' AND active = 1 AND can_edit_photo = 1",
    ).bind(image, new Date().toISOString(), data.identity.email).run();
    if (!result.meta.changes) return errorResponse('No tienes permiso para cambiar tu foto de perfil.', 403);
    return json({ ...data.identity, image });
  } catch (error) {
    console.error('Unable to update advisor profile photo', error);
    return errorResponse('No se pudo guardar la foto de perfil.', 503);
  }
};
