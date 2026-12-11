import { errorResponse, hasHomepagePropertySlot, isRecord, json, parseProperty, type AdminContextData, type Env } from '../../_lib';

export const onRequestPatch: PagesFunction<Env, 'id', AdminContextData> = async ({ request, env, params, data }) => {
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return errorResponse('La propiedad no existe.', 404);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }

  let existing: { owner_email: string | null; data_json: string } | null;
  try {
    existing = await env.DB.prepare('SELECT owner_email, data_json FROM properties WHERE id = ?').bind(id).first<{ owner_email: string | null; data_json: string }>();
  } catch (error) {
    console.error('Unable to verify property ownership', error);
    return errorResponse('No se pudo validar la propiedad.', 503);
  }
  if (!existing || (data.identity.role === 'advisor' && existing.owner_email?.toLowerCase() !== data.identity.email)) {
    return errorResponse('La propiedad no existe.', 404);
  }

  let ownerEmail = existing.owner_email ?? undefined;
  let propertyBody = body;
  try {
    if (data.identity.role === 'advisor') {
      const member = await env.DB.prepare(
        'SELECT name, email, whatsapp FROM team_members WHERE email = ? COLLATE NOCASE AND role = ? AND active = 1',
      ).bind(data.identity.email, 'advisor').first<{ name: string; email: string; whatsapp: string }>();
      if (!member) return errorResponse('El perfil de asesor no está activo.', 403);
      let existingProperty: unknown;
      try {
        existingProperty = JSON.parse(existing.data_json);
      } catch (error) {
        console.error('Unable to preserve administrator property settings', error);
        return errorResponse('No se pudieron conservar los enlaces bancarios de la propiedad.', 500);
      }
      ownerEmail = member.email;
      propertyBody = {
        ...(isRecord(body) ? body : {}),
        advisorName: member.name,
        advisorEmail: member.email,
        advisorWhatsapp: member.whatsapp,
        featured: false,
        bankLinks: isRecord(existingProperty) ? existingProperty.bankLinks : {},
      };
    } else if (isRecord(body)) {
      if (body.ownerEmail !== undefined && body.ownerEmail !== null && typeof body.ownerEmail !== 'string') {
        return errorResponse('La asignación del asesor no es válida.', 400);
      }
      if (typeof body.ownerEmail === 'string') {
        if (!body.ownerEmail.trim()) {
          ownerEmail = undefined;
        } else {
          const member = await env.DB.prepare(
            'SELECT email FROM team_members WHERE email = ? COLLATE NOCASE AND role = ? AND active = 1',
          ).bind(body.ownerEmail.trim().toLowerCase(), 'advisor').first<{ email: string }>();
          if (!member) return errorResponse('Selecciona un asesor activo para asignar la propiedad.', 400);
          ownerEmail = member.email;
        }
      }
    }
  } catch (error) {
    console.error('Unable to resolve the property owner', error);
    return errorResponse('No se pudo validar el asesor asignado.', 503);
  }

  const parsed = parseProperty(propertyBody, id, ownerEmail);
  if (!parsed) return errorResponse('Revisa los campos obligatorios de la propiedad.', 400);
  if (data.identity.role === 'admin' && parsed.status === 'published' && parsed.property.featured) {
    try {
      if (!await hasHomepagePropertySlot(env.DB, id)) {
        return errorResponse('Ya hay 6 propiedades fijas en la página de inicio. Desmarca una antes de fijar otra.', 409);
      }
    } catch (error) {
      console.error('Unable to verify homepage property limit', error);
      return errorResponse('No se pudo validar el espacio disponible en la página de inicio.', 503);
    }
  }
  const now = new Date().toISOString();

  try {
    const result = await env.DB.prepare(
      "UPDATE properties SET slug = ?, title = ?, reference = ?, status = ?, data_json = ?, owner_email = ?, updated_at = ?, published_at = CASE WHEN ? = 'published' THEN COALESCE(published_at, ?) ELSE NULL END WHERE id = ?",
    ).bind(parsed.property.slug, parsed.property.title, parsed.property.reference, parsed.status, JSON.stringify(parsed.property), ownerEmail ?? null, now, parsed.status, now, id).run();
    if (!result.meta.changes) return errorResponse('La propiedad no existe.', 404);
    return json(parsed.property);
  } catch (error) {
    console.error('Unable to update property', error);
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      return errorResponse('Ya existe una propiedad con ese enlace o referencia.', 409);
    }
    return errorResponse('No se pudo actualizar la propiedad.', 500);
  }
};

export const onRequestDelete: PagesFunction<Env, 'id', AdminContextData> = async ({ env, params, data }) => {
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return errorResponse('La propiedad no existe.', 404);
  try {
    const statement = data.identity.role === 'admin'
      ? env.DB.prepare('DELETE FROM properties WHERE id = ?').bind(id)
      : env.DB.prepare('DELETE FROM properties WHERE id = ? AND owner_email = ? COLLATE NOCASE').bind(id, data.identity.email);
    const result = await statement.run();
    if (!result.meta.changes) return errorResponse('La propiedad no existe.', 404);
    return json({ deleted: true });
  } catch (error) {
    console.error('Unable to delete property', error);
    return errorResponse('No se pudo eliminar la propiedad.', 500);
  }
};
