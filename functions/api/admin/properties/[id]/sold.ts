import { errorResponse, isRecord, json, type AdminContextData, type Env } from '../../../_lib';

export const onRequestPatch: PagesFunction<Env, 'id', AdminContextData> = async ({ request, env, params, data }) => {
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!id) return errorResponse('La propiedad no existe.', 404);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  if (!isRecord(body) || typeof body.sold !== 'boolean') {
    return errorResponse('El estado de venta no es válido.', 400);
  }

  const now = new Date().toISOString();
  const statement = data.identity.role === 'admin'
    ? env.DB.prepare(
      "UPDATE properties SET data_json = json_set(data_json, '$.sold', json(?)), updated_at = ? WHERE id = ? AND status = 'published'",
    ).bind(JSON.stringify(body.sold), now, id)
    : env.DB.prepare(
      "UPDATE properties SET data_json = json_set(data_json, '$.sold', json(?)), updated_at = ? WHERE id = ? AND status = 'published' AND owner_email = ? COLLATE NOCASE",
    ).bind(JSON.stringify(body.sold), now, id, data.identity.email);

  try {
    const result = await statement.run();
    if (!result.meta.changes) return errorResponse('La propiedad publicada no existe o no tienes permiso para modificarla.', 404);
    return json({ sold: body.sold });
  } catch (error) {
    console.error('Unable to update property sale status', error);
    return errorResponse('No se pudo actualizar el estado de venta.', 500);
  }
};
