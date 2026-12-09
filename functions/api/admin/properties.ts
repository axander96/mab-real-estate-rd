import { errorResponse, json, parseProperty, readPropertyRows, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    return json(await readPropertyRows(env.DB));
  } catch (error) {
    console.error('Unable to load admin property list', error);
    return errorResponse('No se pudieron cargar las propiedades.', 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }

  const id = crypto.randomUUID();
  const parsed = parseProperty(body, id);
  if (!parsed) return errorResponse('Revisa los campos obligatorios de la propiedad.', 400);

  const now = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT INTO properties (id, slug, title, reference, status, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(id, parsed.property.slug, parsed.property.title, parsed.property.reference, parsed.status, JSON.stringify(parsed.property), now, now).run();
    return json(parsed.property, 201);
  } catch (error) {
    console.error('Unable to create property', error);
    if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
      return errorResponse('Ya existe una propiedad con ese enlace o referencia.', 409);
    }
    return errorResponse('No se pudo guardar la propiedad.', 500);
  }
};
