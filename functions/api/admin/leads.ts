import { errorResponse, json, type AdminContextData, type Env } from '../_lib';

const PAGE_SIZE = 25;

export const onRequestGet: PagesFunction<Env, string, AdminContextData> = async ({ env, data, request }) => {
  const pageValue = new URL(request.url).searchParams.get('page') ?? '1';
  if (!/^[1-9]\d{0,5}$/.test(pageValue)) return errorResponse('La página solicitada no es válida.', 400);
  const page = Number(pageValue);
  const offset = (page - 1) * PAGE_SIZE;
  const advisorFilter = data.identity.role === 'advisor'
    ? `WHERE l.source = 'property'
        AND COALESCE(p.owner_email, json_extract(p.data_json, '$.advisorEmail')) COLLATE NOCASE = ?`
    : '';

  try {
    const countQuery = env.DB.prepare(
      `SELECT COUNT(*) AS total
      FROM leads l
      LEFT JOIN properties p ON p.id = l.property_id
      ${advisorFilter}`,
    );
    const rowsQuery = env.DB.prepare(
      `SELECT l.id, l.name, l.email, l.phone, l.message, l.source, l.reason,
          l.property_title AS propertyTitle, l.property_reference AS propertyReference,
          COALESCE(l.advisor_name, advisor.name, json_extract(p.data_json, '$.advisorName')) AS advisorName,
          l.consent_at AS consentAt, l.submitted_at AS submittedAt
        FROM leads l
        LEFT JOIN properties p ON p.id = l.property_id
        LEFT JOIN team_members advisor
          ON advisor.role = 'advisor'
          AND advisor.email = COALESCE(p.owner_email, json_extract(p.data_json, '$.advisorEmail')) COLLATE NOCASE
        ${advisorFilter}
        ORDER BY l.submitted_at DESC, l.id DESC LIMIT ? OFFSET ?`,
    );
    const [count, rows] = data.identity.role === 'admin'
      ? await Promise.all([
        countQuery.first<{ total: number }>(),
        rowsQuery.bind(PAGE_SIZE, offset).all(),
      ])
      : await Promise.all([
        countQuery.bind(data.identity.email).first<{ total: number }>(),
        rowsQuery.bind(data.identity.email, PAGE_SIZE, offset).all(),
      ]);
    if (!count) throw new Error('Contact count query returned no result.');
    return json({ items: rows.results, total: count.total, page, pageSize: PAGE_SIZE });
  } catch (error) {
    console.error('Unable to load contact requests', error);
    return errorResponse('No se pudieron cargar los contactos.', 500);
  }
};
