import { errorResponse, isRecord, json, type AdminContextData, type Env } from '../_lib';
import { leadVisibilityScope } from './_leadScope';

const PAGE_SIZE = 25;

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env, data }) => {
  const scope = leadVisibilityScope(data.identity);
  try {
    const result = await env.DB.prepare(
      `SELECT COUNT(l.id) AS unreadCount
      FROM leads l
      LEFT JOIN properties p ON p.id = l.property_id
      LEFT JOIN lead_read_receipts receipt
        ON receipt.lead_id = l.id AND receipt.reader_email = ? COLLATE NOCASE
      WHERE receipt.lead_id IS NULL AND ${scope.clause}`,
    ).bind(data.identity.email, ...scope.bindings).first<{ unreadCount: number }>();
    if (!result) throw new Error('Unread lead count query returned no result.');
    return json({ unreadCount: result.unreadCount });
  } catch (error) {
    console.error('Unable to load unread contact count', error);
    return errorResponse('No se pudo actualizar el contador de consultas.', 500);
  }
};

export const onRequestPost: PagesFunction<Env, string, AdminContextData> = async ({ request, env, data }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  if (!isRecord(body) || !Array.isArray(body.leadIds) || body.leadIds.length > PAGE_SIZE) {
    return errorResponse('La lista de consultas no es válida.', 400);
  }
  if (body.leadIds.some((id) => typeof id !== 'string' || !id.trim() || id.trim().length > 100)) {
    return errorResponse('La lista de consultas no es válida.', 400);
  }

  const leadIds = [...new Set(body.leadIds.map((id) => typeof id === 'string' ? id.trim() : ''))];
  if (!leadIds.length) return json({ markedRead: 0 });

  const scope = leadVisibilityScope(data.identity);
  const placeholders = leadIds.map(() => '?').join(', ');
  try {
    const result = await env.DB.prepare(
      `INSERT OR IGNORE INTO lead_read_receipts (lead_id, reader_email, read_at)
      SELECT l.id, ?, ?
      FROM leads l
      LEFT JOIN properties p ON p.id = l.property_id
      WHERE l.id IN (${placeholders}) AND ${scope.clause}`,
    ).bind(data.identity.email, new Date().toISOString(), ...leadIds, ...scope.bindings).run();
    return json({ markedRead: result.meta.changes });
  } catch (error) {
    console.error('Unable to mark contact requests as read', error);
    return errorResponse('No se pudieron marcar las consultas como leídas.', 500);
  }
};
