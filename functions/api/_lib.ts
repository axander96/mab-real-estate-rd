import type { AdminProperty, Operation, Currency } from '../../src/types';

export type ListingStatus = AdminProperty['status'];

export interface Env {
  DB: D1Database;
  PROPERTY_IMAGES: R2Bucket;
  CF_ACCESS_TEAM_DOMAIN: string;
  CF_ACCESS_AUD: string;
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export function errorResponse(message: string, status: number): Response {
  return json({ error: message }, status);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isImageUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false;
  return value.startsWith('/api/media/') || /^https:\/\//i.test(value);
}

export function parseProperty(value: unknown, id: string): { property: AdminProperty; status: ListingStatus } | null {
  if (!isRecord(value)) return null;

  const operation = value.operation;
  const currency = value.currency;
  const period = value.period;
  const status = value.status;
  const gallery = value.gallery;
  const amenities = value.amenities;
  const slug = typeof value.slug === 'string' ? value.slug.trim() : '';
  const title = typeof value.title === 'string' ? value.title.trim() : '';
  const reference = typeof value.reference === 'string' ? value.reference.trim() : '';
  const image = value.image;
  const price = value.price;
  const area = value.area;
  const optionalNumber = (field: unknown) => {
    if (field === '' || field === null || field === undefined) return undefined;
    return typeof field === 'number' && Number.isInteger(field) && field >= 0 ? field : undefined;
  };
  const optionalNumberIsValid = (field: unknown) => (
    field === '' || field === null || field === undefined || optionalNumber(field) !== undefined
  );
  const optionalString = (field: unknown) => typeof field === 'string' ? field.trim().slice(0, 1000) : '';
  const advisorName = typeof value.advisorName === 'string' ? value.advisorName.trim() : '';
  const advisorEmail = typeof value.advisorEmail === 'string' ? value.advisorEmail.trim() : '';
  const advisorWhatsappRaw = typeof value.advisorWhatsapp === 'string' ? value.advisorWhatsapp.trim() : '';
  const advisorWhatsapp = advisorWhatsappRaw.replace(/\D/g, '');

  if (
    !slug
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    || !title
    || !reference
    || !['Venta', 'Alquiler', 'Vacacional'].includes(String(operation))
    || !['DOP', 'USD'].includes(String(currency))
    || (period !== undefined && period !== '' && !['mes', 'noche'].includes(String(period)))
    || !['draft', 'published'].includes(String(status))
    || typeof price !== 'number'
    || !Number.isFinite(price)
    || price < 0
    || typeof area !== 'number'
    || !Number.isFinite(area)
    || area <= 0
    || title.length > 160
    || reference.length > 40
    || !optionalString(value.location)
    || optionalString(value.location).length > 200
    || !optionalString(value.province)
    || optionalString(value.province).length > 100
    || !optionalString(value.type)
    || optionalString(value.type).length > 80
    || !optionalString(value.description)
    || optionalString(value.description).length > 5000
    || !optionalNumberIsValid(value.bedrooms)
    || !optionalNumberIsValid(value.bathrooms)
    || !optionalNumberIsValid(value.parking)
    || typeof value.featured !== 'boolean'
    || (value.advisorName !== undefined && value.advisorName !== null && typeof value.advisorName !== 'string')
    || advisorName.length > 120
    || (value.advisorWhatsapp !== undefined && value.advisorWhatsapp !== null && typeof value.advisorWhatsapp !== 'string')
    || (advisorWhatsappRaw && (advisorWhatsapp.length < 8 || advisorWhatsapp.length > 15))
    || (value.advisorEmail !== undefined && value.advisorEmail !== null && typeof value.advisorEmail !== 'string')
    || advisorEmail.length > 254
    || (advisorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(advisorEmail))
    || !isImageUrl(image)
    || !Array.isArray(gallery)
    || gallery.length > 20
    || !gallery.every(isImageUrl)
    || !Array.isArray(amenities)
    || amenities.length > 40
    || !amenities.every((item) => typeof item === 'string' && item.trim().length <= 100)
  ) {
    return null;
  }

  const property: AdminProperty = {
    id,
    slug,
    title: title.slice(0, 160),
    location: optionalString(value.location).slice(0, 200),
    province: optionalString(value.province).slice(0, 100),
    type: optionalString(value.type).slice(0, 80),
    operation: operation as Operation,
    price: price as number,
    currency: currency as Currency,
    ...(period === 'mes' || period === 'noche' ? { period } : {}),
    area: area as number,
    ...(optionalNumber(value.bedrooms) !== undefined && { bedrooms: optionalNumber(value.bedrooms) }),
    ...(optionalNumber(value.bathrooms) !== undefined && { bathrooms: optionalNumber(value.bathrooms) }),
    ...(optionalNumber(value.parking) !== undefined && { parking: optionalNumber(value.parking) }),
    image,
    gallery: gallery.filter((item): item is string => isImageUrl(item)),
    description: optionalString(value.description).slice(0, 5000),
    amenities: amenities.map((item) => String(item).trim()).filter(Boolean),
    featured: value.featured === true,
    reference: reference.slice(0, 40),
    status: status as ListingStatus,
    ...(advisorName && { advisorName }),
    ...(advisorWhatsapp && { advisorWhatsapp }),
    ...(advisorEmail && { advisorEmail }),
  };

  return { property, status: property.status };
}

export async function readPropertyRows(
  db: D1Database,
  status?: ListingStatus,
): Promise<AdminProperty[]> {
  const statement = status
    ? db.prepare('SELECT id, data_json, status FROM properties WHERE status = ? ORDER BY created_at DESC').bind(status)
    : db.prepare('SELECT id, data_json, status FROM properties ORDER BY created_at DESC');
  const { results } = await statement.all<{ id: string; data_json: string; status: ListingStatus }>();
  return results.map(({ id, data_json, status: rowStatus }) => ({
    ...JSON.parse(data_json) as Omit<AdminProperty, 'status'>,
    id,
    status: rowStatus,
  }));
}
