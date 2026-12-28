import { errorResponse, isRecord, json, readAdvisorRows, type AdminContextData, type Env } from '../../_lib';

function parseAdvisorUpdate(value: unknown) {
  if (!isRecord(value)) return null;
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const email = typeof value.email === 'string' ? value.email.trim().toLowerCase() : '';
  const specialty = typeof value.specialty === 'string' ? value.specialty.trim() : '';
  const bio = typeof value.bio === 'string' ? value.bio.trim() : '';
  const experience = typeof value.experience === 'string' ? value.experience.trim() : '';
  const whatsapp = typeof value.whatsapp === 'string' ? value.whatsapp.replace(/\D/g, '') : '';
  const image = typeof value.image === 'string' ? value.image.trim() : '';
  const active = value.active;
  const canEditPhoto = value.canEditPhoto;
  const canEditBio = value.canEditBio;
  if (
    !name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254
    || specialty.length > 160 || bio.length > 1200 || experience.length > 80
    || (whatsapp && (whatsapp.length < 8 || whatsapp.length > 15))
    || (image && image.length > 2048)
    || (active !== true && active !== false)
    || (canEditPhoto !== true && canEditPhoto !== false)
    || (canEditBio !== true && canEditBio !== false)
  ) return null;
  if (image && !image.startsWith('/api/media/') && !/^https:\/\//i.test(image)) return null;
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug) return null;
  return { name, email, specialty, bio, experience, whatsapp, image, active, canEditPhoto, canEditBio, slug };
}

export const onRequestPatch: PagesFunction<Env, 'id', AdminContextData> = async ({ request, env, params, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede editar asesores.', 403);
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return errorResponse('El asesor no existe.', 404);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  const advisor = parseAdvisorUpdate(body);
  if (!advisor) return errorResponse('Revisa los datos del asesor.', 400);
  let existing: { email: string } | null;
  try {
    existing = await env.DB.prepare(
      "SELECT email FROM team_members WHERE id = ? AND role = 'advisor'",
    ).bind(id).first<{ email: string }>();
  } catch (error) {
    console.error('Unable to verify advisor record', error);
    return errorResponse('No se pudo validar el asesor.', 503);
  }
  if (!existing) return errorResponse('El asesor no existe.', 404);
  const now = new Date().toISOString();

  try {
    const statements = [
      env.DB.prepare(
        'UPDATE team_members SET email = ?, name = ?, active = ?, slug = ?, specialty = ?, bio = ?, experience = ?, whatsapp = ?, image = ?, can_edit_photo = ?, can_edit_bio = ?, updated_at = ? WHERE id = ? AND role = ?',
      ).bind(advisor.email, advisor.name, advisor.active ? 1 : 0, advisor.slug, advisor.specialty, advisor.bio, advisor.experience, advisor.whatsapp, advisor.image, advisor.canEditPhoto ? 1 : 0, advisor.canEditBio ? 1 : 0, now, id, 'advisor'),
    ];
    if (existing.email.toLowerCase() !== advisor.email) {
      statements.push(
        env.DB.prepare('UPDATE properties SET owner_email = ? WHERE owner_email = ? COLLATE NOCASE').bind(advisor.email, existing.email),
      );
    }
    await env.DB.batch(statements);
    const updated = (await readAdvisorRows(env.DB)).find((item) => item.id === id);
    if (!updated) return errorResponse('No se pudo cargar el asesor actualizado.', 500);
    return json(updated);
  } catch (error) {
    console.error('Unable to update advisor', error);
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      return errorResponse('Ya existe un usuario con ese correo o un asesor con ese nombre.', 409);
    }
    return errorResponse('No se pudo actualizar el asesor.', 500);
  }
};

export const onRequestDelete: PagesFunction<Env, 'id', AdminContextData> = async ({ env, params, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede eliminar asesores.', 403);
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id || id.length > 100) return errorResponse('El asesor no existe.', 404);

  try {
    const advisor = await env.DB.prepare(
      "SELECT email FROM team_members WHERE id = ? AND role = 'advisor'",
    ).bind(id).first<{ email: string }>();
    if (!advisor) return errorResponse('El asesor no existe.', 404);

    const [propertiesResult, advisorResult] = await env.DB.batch([
      env.DB.prepare('DELETE FROM properties WHERE owner_email = ? COLLATE NOCASE').bind(advisor.email),
      env.DB.prepare("DELETE FROM team_members WHERE id = ? AND role = 'advisor'").bind(id),
    ]);
    if (!advisorResult.meta.changes) return errorResponse('El asesor no existe.', 404);

    return json({ deleted: true, deletedProperties: propertiesResult.meta.changes });
  } catch (error) {
    console.error('Unable to delete advisor', error);
    return errorResponse('No se pudo eliminar el asesor y sus propiedades.', 500);
  }
};
