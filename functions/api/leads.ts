import { errorResponse, isRecord, json, type Env } from './_lib';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return errorResponse('Origen de solicitud no permitido.', 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('El cuerpo de la solicitud debe ser JSON válido.', 400);
  }
  if (!isRecord(body)) return errorResponse('Revisa los datos del formulario.', 400);

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const phoneDigits = phone.replace(/\D/g, '');
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const source = body.source === 'contact' || body.source === 'property' ? body.source : null;
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  const propertyId = typeof body.propertyId === 'string' ? body.propertyId.trim() : '';
  const invalidPropertyId = body.propertyId !== undefined
    && body.propertyId !== null
    && (source !== 'property' || typeof body.propertyId !== 'string' || propertyId.length > 100);

  if (
    name.length < 2
    || name.length > 120
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || email.length > 254
    || phone.length > 30
    || phoneDigits.length < 7
    || phoneDigits.length > 15
    || message.length > 5000
    || !source
    || (source === 'contact' && (!reason || reason.length > 120 || !message))
    || (source === 'property' && (!propertyId || propertyId.length > 100))
    || invalidPropertyId
    || body.consent !== true
  ) {
    return errorResponse('Revisa los campos y autoriza el uso de tus datos para responder a esta solicitud.', 400);
  }

  let propertyTitle: string | null = null;
  let propertyReference: string | null = null;
  let advisorName: string | null = null;
  if (source === 'property') {
    try {
      const property = await env.DB.prepare(
        `SELECT p.title, p.reference,
          COALESCE(advisor.name, json_extract(p.data_json, '$.advisorName')) AS advisor_name
        FROM properties p
        LEFT JOIN team_members advisor
          ON advisor.role = 'advisor'
          AND advisor.email = COALESCE(p.owner_email, json_extract(p.data_json, '$.advisorEmail')) COLLATE NOCASE
        WHERE p.id = ? AND p.status = ?`,
      ).bind(propertyId, 'published').first<{
        title: string;
        reference: string;
        advisor_name: string | null;
      }>();
      if (!property) return errorResponse('La propiedad ya no está disponible para consultas.', 400);
      propertyTitle = property.title;
      propertyReference = property.reference;
      advisorName = property.advisor_name;
    } catch (error) {
      console.error('Unable to validate property inquiry', error);
      return errorResponse('No se pudo validar la propiedad. Inténtalo de nuevo.', 500);
    }
  }

  const id = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT INTO leads (id, name, email, phone, message, source, reason, property_id, property_title, property_reference, advisor_name, consent_at, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(
      id,
      name,
      email,
      phone,
      message,
      source,
      source === 'contact' ? reason : '',
      source === 'property' ? propertyId : null,
      propertyTitle,
      propertyReference,
      advisorName,
      submittedAt,
      submittedAt,
    ).run();
    return json({ message: 'Solicitud recibida.' }, 201);
  } catch (error) {
    console.error('Unable to save public contact request', error);
    return errorResponse('No se pudo guardar tu solicitud. Inténtalo de nuevo.', 500);
  }
};
