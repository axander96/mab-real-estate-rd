import { errorResponse, isRecord, json, readAdvisorRows, type AdminContextData, type Env } from '../_lib';

function parseAdvisor(value: unknown) {
  if (!isRecord(value)) return null;
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const email = typeof value.email === 'string' ? value.email.trim().toLowerCase() : '';
  const specialty = typeof value.specialty === 'string' ? value.specialty.trim() : '';
  const bio = typeof value.bio === 'string' ? value.bio.trim() : '';
  const experience = typeof value.experience === 'string' ? value.experience.trim() : '';
  const whatsapp = typeof value.whatsapp === 'string' ? value.whatsapp.replace(/\D/g, '') : '';
  const image = typeof value.image === 'string' ? value.image.trim() : '';
  const active = value.active === undefined ? true : value.active;
  const canEditPhoto = value.canEditPhoto === undefined ? false : value.canEditPhoto;
  const canEditBio = value.canEditBio === undefined ? false : value.canEditBio;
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

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede gestionar asesores.', 403);
  try {
    return json(await readAdvisorRows(env.DB));
  } catch (error) {
    console.error('Unable to load advisors', error);
    return errorResponse('No se pudieron cargar los asesores.', 500);
  }
};

export const onRequestPost: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede crear asesores.', 403);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  const advisor = parseAdvisor(body);
  if (!advisor) return errorResponse('Revisa el nombre, correo y datos del asesor.', 400);

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT INTO team_members (id, email, name, role, active, slug, specialty, bio, languages_json, experience, whatsapp, image, can_edit_photo, can_edit_bio, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(
      id,
      advisor.email,
      advisor.name,
      'advisor',
      advisor.active ? 1 : 0,
      advisor.slug,
      advisor.specialty,
      advisor.bio,
      JSON.stringify(['Español']),
      advisor.experience,
      advisor.whatsapp,
      advisor.image,
      advisor.canEditPhoto ? 1 : 0,
      advisor.canEditBio ? 1 : 0,
      now,
      now,
    ).run();
    return json({ id, ...advisor, role: 'Asesor inmobiliario', languages: ['Español'], recentPropertySlugs: [] }, 201);
  } catch (error) {
    console.error('Unable to create advisor', error);
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      return errorResponse('Ya existe un usuario con ese correo o un asesor con ese nombre.', 409);
    }
    return errorResponse('No se pudo crear el asesor.', 500);
  }
};
