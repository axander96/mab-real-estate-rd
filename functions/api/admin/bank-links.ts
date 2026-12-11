import { errorResponse, isRecord, json, parseMortgageLinks, readMortgageLinks, type AdminContextData, type Env } from '../_lib';

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede consultar los enlaces bancarios.', 403);
  try {
    return json(await readMortgageLinks(env.DB));
  } catch (error) {
    console.error('Unable to load mortgage bank links', error);
    return errorResponse('No se pudieron cargar los enlaces bancarios.', 500);
  }
};

export const onRequestPut: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  if (data.identity.role !== 'admin') return errorResponse('Solo administración puede editar los enlaces bancarios.', 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  if (!isRecord(body) || !Object.hasOwn(body, 'links')) {
    return errorResponse('Debes enviar los enlaces bancarios que deseas guardar.', 400);
  }
  const links = parseMortgageLinks(body.links);
  if (!links) return errorResponse('Revisa que cada enlace bancario sea una URL HTTPS válida.', 400);

  try {
    await env.DB.prepare(
      'INSERT INTO mortgage_bank_links (id, links_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET links_json = excluded.links_json, updated_at = excluded.updated_at',
    ).bind('global', JSON.stringify(links), new Date().toISOString()).run();
    return json(links);
  } catch (error) {
    console.error('Unable to save mortgage bank links', error);
    return errorResponse('No se pudieron guardar los enlaces bancarios.', 500);
  }
};
