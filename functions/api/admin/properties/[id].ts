import { errorResponse, json, parseProperty, type Env } from '../../_lib';

export const onRequestPatch: PagesFunction<Env, 'id'> = async ({ request, env, params }) => {
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return errorResponse('La propiedad no existe.', 404);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }

  const parsed = parseProperty(body, id);
  if (!parsed) return errorResponse('Revisa los campos obligatorios de la propiedad.', 400);
  const now = new Date().toISOString();

  try {
    const result = await env.DB.prepare(
      'UPDATE properties SET slug = ?, title = ?, reference = ?, status = ?, data_json = ?, updated_at = ? WHERE id = ?',
    ).bind(parsed.property.slug, parsed.property.title, parsed.property.reference, parsed.status, JSON.stringify(parsed.property), now, id).run();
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

export const onRequestDelete: PagesFunction<Env, 'id'> = async ({ env, params }) => {
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return errorResponse('La propiedad no existe.', 404);
  try {
    const result = await env.DB.prepare('DELETE FROM properties WHERE id = ?').bind(id).run();
    if (!result.meta.changes) return errorResponse('La propiedad no existe.', 404);
    return json({ deleted: true });
  } catch (error) {
    console.error('Unable to delete property', error);
    return errorResponse('No se pudo eliminar la propiedad.', 500);
  }
};
