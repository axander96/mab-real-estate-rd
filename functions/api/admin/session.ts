import { errorResponse, isRecord, json, type AdminContextData, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = ({ data }) => json(data.identity);

export const onRequestPatch: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  if (!isRecord(body) || Object.keys(body).some((key) => key !== 'image' && key !== 'bio')) {
    return errorResponse('Los datos del perfil no son válidos.', 400);
  }
  const updatesImage = Object.prototype.hasOwnProperty.call(body, 'image');
  const updatesBio = Object.prototype.hasOwnProperty.call(body, 'bio');
  if (!updatesImage && !updatesBio) return errorResponse('No se indicó ningún cambio.', 400);
  if (data.identity.role !== 'advisor') return errorResponse('Solo los asesores pueden editar su perfil.', 403);
  if (updatesImage && !data.identity.canEditPhoto) return errorResponse('No tienes permiso para cambiar tu foto de perfil.', 403);
  if (updatesBio && !data.identity.canEditBio) return errorResponse('No tienes permiso para cambiar la descripción de tu perfil.', 403);

  const image = updatesImage && typeof body.image === 'string' ? body.image.trim() : '';
  if (updatesImage && (
    typeof body.image !== 'string'
    || image.length > 2048
    || (image && !image.startsWith('/api/media/') && !/^https:\/\//i.test(image))
  )) return errorResponse('Selecciona una imagen válida.', 400);
  const bio = updatesBio && typeof body.bio === 'string' ? body.bio.trim() : '';
  if (updatesBio && (typeof body.bio !== 'string' || bio.length > 1200)) {
    return errorResponse('La descripción no puede superar los 1200 caracteres.', 400);
  }

  try {
    const assignments: string[] = [];
    const values: string[] = [];
    if (updatesImage) {
      assignments.push('image = ?');
      values.push(image);
    }
    if (updatesBio) {
      assignments.push('bio = ?');
      values.push(bio);
    }
    assignments.push('updated_at = ?');
    values.push(new Date().toISOString(), data.identity.email);
    const permissionFilters = [
      ...(updatesImage ? ['can_edit_photo = 1'] : []),
      ...(updatesBio ? ['can_edit_bio = 1'] : []),
    ];
    const result = await env.DB.prepare(
      `UPDATE team_members SET ${assignments.join(', ')} WHERE email = ? COLLATE NOCASE AND role = 'advisor' AND active = 1${permissionFilters.length ? ` AND ${permissionFilters.join(' AND ')}` : ''}`,
    ).bind(...values).run();
    if (!result.meta.changes) return errorResponse('El permiso para editar tu perfil ya no está activo.', 403);
    return json({
      ...data.identity,
      ...(updatesImage ? { image } : {}),
      ...(updatesBio ? { bio } : {}),
    });
  } catch (error) {
    console.error('Unable to update advisor profile', error);
    return errorResponse('No se pudieron guardar los cambios del perfil.', 503);
  }
};
