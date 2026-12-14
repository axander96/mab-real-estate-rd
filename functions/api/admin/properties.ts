import { errorResponse, hasHomepagePropertySlot, isRecord, json, parseProperty, readPropertyRows, type AdminContextData, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env, data }) => {
  try {
    const ownerEmail = data.identity.role === 'advisor' ? data.identity.email : undefined;
    return json(await readPropertyRows(env.DB, undefined, ownerEmail));
  } catch (error) {
    console.error('Unable to load admin property list', error);
    return errorResponse('No se pudieron cargar las propiedades.', 500);
  }
};

export const onRequestPost: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }

  let ownerEmail: string | undefined;
  let propertyBody = body;
  try {
    if (data.identity.role === 'advisor') {
      const member = await env.DB.prepare(
        'SELECT name, email, whatsapp FROM team_members WHERE email = ? COLLATE NOCASE AND role = ? AND active = 1',
      ).bind(data.identity.email, 'advisor').first<{ name: string; email: string; whatsapp: string }>();
      if (!member) return errorResponse('El perfil de asesor no está activo.', 403);
      ownerEmail = member.email;
      propertyBody = {
        ...(isRecord(body) ? body : {}),
        advisorName: member.name,
        advisorEmail: member.email,
        advisorWhatsapp: member.whatsapp,
        featured: false,
      };
    } else if (isRecord(body)) {
      if (body.ownerEmail !== undefined && body.ownerEmail !== null && typeof body.ownerEmail !== 'string') {
        return errorResponse('La asignación del asesor no es válida.', 400);
      }
      if (typeof body.ownerEmail === 'string' && body.ownerEmail.trim()) {
        const member = await env.DB.prepare(
          'SELECT name, email, whatsapp FROM team_members WHERE email = ? COLLATE NOCASE AND role = ? AND active = 1',
        ).bind(body.ownerEmail.trim().toLowerCase(), 'advisor').first<{ name: string; email: string; whatsapp: string }>();
        if (!member) return errorResponse('Selecciona un asesor activo para asignar la propiedad.', 400);
        ownerEmail = member.email;
        propertyBody = {
          ...body,
          advisorName: member.name,
          advisorEmail: member.email,
          advisorWhatsapp: member.whatsapp,
        };
      }
    }
  } catch (error) {
    console.error('Unable to resolve the property owner', error);
    return errorResponse('No se pudo validar el asesor asignado.', 503);
  }

  const id = crypto.randomUUID();
  const parsed = parseProperty(propertyBody, id, ownerEmail);
  if (!parsed) return errorResponse('Revisa los campos obligatorios de la propiedad.', 400);
  if (parsed.property.sold) return errorResponse('Las propiedades nuevas no se pueden marcar como vendidas.', 400);
  if (data.identity.role === 'admin' && parsed.status === 'published' && parsed.property.featured) {
    try {
      if (!await hasHomepagePropertySlot(env.DB)) {
        return errorResponse('Ya hay 6 propiedades fijas en la página de inicio. Desmarca una antes de fijar otra.', 409);
      }
    } catch (error) {
      console.error('Unable to verify homepage property limit', error);
      return errorResponse('No se pudo validar el espacio disponible en la página de inicio.', 503);
    }
  }

  const now = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT INTO properties (id, slug, title, reference, status, data_json, owner_email, created_at, updated_at, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(id, parsed.property.slug, parsed.property.title, parsed.property.reference, parsed.status, JSON.stringify(parsed.property), ownerEmail ?? null, now, now, parsed.status === 'published' ? now : null).run();
    return json(parsed.property, 201);
  } catch (error) {
    console.error('Unable to create property', error);
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      return errorResponse('Ya existe una propiedad con ese enlace o referencia.', 409);
    }
    return errorResponse('No se pudo guardar la propiedad.', 500);
  }
};
