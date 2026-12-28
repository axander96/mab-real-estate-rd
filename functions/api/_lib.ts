import { HOME_PROPERTY_LIMIT, mortgageBanks, type AdminAdvisor, type AdminProperty, type AdminSession, type MortgageBankLinks, type Operation, type Currency, type SiteContent } from '../../src/types';
import { defaultSiteContent } from '../../src/siteContent';

export type ListingStatus = AdminProperty['status'];
export type AdminIdentity = AdminSession;
export type AdminContextData = { identity: AdminIdentity };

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

export function parseMortgageLinks(value: unknown): MortgageBankLinks | null {
  if (value === undefined) return {};
  if (!isRecord(value) || Object.keys(value).some((key) => !mortgageBanks.some((bank) => bank.id === key))) return null;

  const links: MortgageBankLinks = {};
  for (const bank of mortgageBanks) {
    const raw = value[bank.id];
    if (raw === undefined || raw === '') continue;
    if (typeof raw !== 'string' || raw.length > 2048) return null;
    const link = raw.trim();
    if (!link) continue;
    try {
      const url = new URL(link);
      if (url.protocol !== 'https:' || !url.hostname) return null;
      links[bank.id] = url.toString();
    } catch {
      return null;
    }
  }
  return links;
}

export async function readMortgageLinks(db: D1Database): Promise<MortgageBankLinks> {
  const row = await db.prepare(
    "SELECT links_json FROM mortgage_bank_links WHERE id = 'global'",
  ).first<{ links_json: string }>();
  if (!row) return {};

  let storedLinks: unknown;
  try {
    storedLinks = JSON.parse(row.links_json);
  } catch (error) {
    throw new Error('Stored mortgage bank links are not valid JSON.', { cause: error });
  }
  const links = parseMortgageLinks(storedLinks);
  if (!links) throw new Error('Stored mortgage bank links are invalid.');
  return links;
}

export function parseProperty(value: unknown, id: string, ownerEmail?: string): { property: AdminProperty; status: ListingStatus } | null {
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
  const socialImage = value.socialImage;
  const price = value.price;
  const area = value.area;
  const areaText = typeof area === 'string' ? area.trim() : '';
  const areaIsValid = typeof area === 'number'
    ? Number.isFinite(area) && area > 0
    : typeof area === 'string'
      && areaText.length <= 60
      && /^\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)*$/.test(areaText)
      && areaText.split('/').every((part) => Number(part.trim()) > 0);
  const optionalQuantity = (field: unknown) => {
    if (field === '' || field === null || field === undefined) return undefined;
    if (typeof field === 'number') return Number.isFinite(field) && field >= 0 ? field : undefined;
    if (typeof field !== 'string') return undefined;
    const quantity = field.trim();
    return quantity.length <= 20 && /^\d+(?:\.\d+|\/\d+)?$/.test(quantity) ? quantity : undefined;
  };
  const optionalQuantityIsValid = (field: unknown) => (
    field === '' || field === null || field === undefined || optionalQuantity(field) !== undefined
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
    || !['Venta', 'Alquiler'].includes(String(operation))
    || !['DOP', 'USD'].includes(String(currency))
    || (period !== undefined && period !== '' && !['mes', 'noche'].includes(String(period)))
    || !['draft', 'published'].includes(String(status))
    || typeof price !== 'number'
    || !Number.isFinite(price)
    || price < 0
    || !areaIsValid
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
    || !optionalQuantityIsValid(value.bedrooms)
    || !optionalQuantityIsValid(value.bathrooms)
    || !optionalQuantityIsValid(value.parking)
    || typeof value.featured !== 'boolean'
    || (value.sold !== undefined && typeof value.sold !== 'boolean')
    || (value.advisorName !== undefined && value.advisorName !== null && typeof value.advisorName !== 'string')
    || advisorName.length > 120
    || (value.advisorWhatsapp !== undefined && value.advisorWhatsapp !== null && typeof value.advisorWhatsapp !== 'string')
    || (advisorWhatsappRaw && (advisorWhatsapp.length < 8 || advisorWhatsapp.length > 15))
    || (value.advisorEmail !== undefined && value.advisorEmail !== null && typeof value.advisorEmail !== 'string')
    || advisorEmail.length > 254
    || (advisorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(advisorEmail))
    || !isImageUrl(image)
    || (socialImage !== undefined && socialImage !== null && !isImageUrl(socialImage))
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
    area: typeof area === 'string' ? areaText : area as number,
    ...(optionalQuantity(value.bedrooms) !== undefined && { bedrooms: optionalQuantity(value.bedrooms) }),
    ...(optionalQuantity(value.bathrooms) !== undefined && { bathrooms: optionalQuantity(value.bathrooms) }),
    ...(optionalQuantity(value.parking) !== undefined && { parking: optionalQuantity(value.parking) }),
    image,
    ...(isImageUrl(socialImage) && { socialImage }),
    gallery: gallery.filter((item): item is string => isImageUrl(item)),
    description: optionalString(value.description).slice(0, 5000),
    amenities: amenities.map((item) => String(item).trim()).filter(Boolean),
    featured: value.featured === true,
    sold: value.sold === true,
    reference: reference.slice(0, 40),
    status: status as ListingStatus,
    ...(ownerEmail && { ownerEmail }),
    ...(advisorName && { advisorName }),
    ...(advisorWhatsapp && { advisorWhatsapp }),
    ...(advisorEmail && { advisorEmail }),
  };

  return { property, status: property.status };
}

export async function readPropertyRows(
  db: D1Database,
  status?: ListingStatus,
  ownerEmail?: string,
): Promise<AdminProperty[]> {
  const clauses: string[] = [];
  const values: string[] = [];
  if (status) {
    clauses.push('status = ?');
    values.push(status);
  }
  if (ownerEmail) {
    clauses.push('owner_email = ? COLLATE NOCASE');
    values.push(ownerEmail);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const { results } = await db.prepare(
    `SELECT id, data_json, status, owner_email FROM properties ${where} ORDER BY COALESCE(published_at, created_at) DESC`,
  ).bind(...values).all<{ id: string; data_json: string; status: ListingStatus; owner_email: string | null }>();
  return results.map(({ id, data_json, status: rowStatus, owner_email }) => ({
    ...JSON.parse(data_json) as Omit<AdminProperty, 'status'>,
    id,
    status: rowStatus,
    ...(owner_email && { ownerEmail: owner_email }),
  }));
}

export async function hasHomepagePropertySlot(db: D1Database, excludingId?: string): Promise<boolean> {
  const statement = excludingId
    ? db.prepare(
      "SELECT COUNT(*) AS total FROM properties WHERE status = 'published' AND json_extract(data_json, '$.featured') = 1 AND id <> ?",
    ).bind(excludingId)
    : db.prepare(
      "SELECT COUNT(*) AS total FROM properties WHERE status = 'published' AND json_extract(data_json, '$.featured') = 1",
    );
  const result = await statement.first<{ total: number }>();
  if (!result) throw new Error('Homepage property count query returned no result.');
  return result.total < HOME_PROPERTY_LIMIT;
}

export async function readSiteContent(db: D1Database): Promise<SiteContent> {
  const row = await db.prepare('SELECT content_json FROM site_content WHERE id = ?').bind('global').first<{ content_json: string }>();
  if (!row) return defaultSiteContent;
  const parsed: unknown = JSON.parse(row.content_json);
  const content = parseSiteContent(parsed);
  if (!content) throw new Error('Stored site content is invalid.');
  return content;
}

export function parseSiteContent(value: unknown): SiteContent | null {
  if (!isRecord(value) || !isRecord(value.hero) || !isRecord(value.company) || !isRecord(value.about) || !isRecord(value.services)) {
    return null;
  }
  const companyContent = value.company;

  const fields: Array<[Record<string, unknown>, string, number]> = [
    [value.hero, 'kicker', 120],
    [value.hero, 'title', 180],
    [value.hero, 'emphasis', 160],
    [value.hero, 'description', 600],
    [value.company, 'email', 254],
    [value.company, 'whatsapp', 30],
    [value.company, 'hours', 120],
    [value.company, 'address', 200],
    [value.about, 'heading', 180],
    [value.about, 'intro', 600],
    [value.about, 'story', 2500],
    [value.about, 'mission', 1200],
    [value.about, 'vision', 1200],
    [value.services, 'intro', 600],
  ];
  if (fields.some(([section, key, max]) => (
    typeof section[key] !== 'string'
    || (section[key] as string).trim().length === 0
    || (section[key] as string).length > max
  ))) return null;

  const email = String(value.company.email).trim();
  const whatsapp = String(value.company.whatsapp).replace(/\D/g, '');
  const instagramLabel = typeof companyContent.instagramLabel === 'string' ? companyContent.instagramLabel.trim() : '';
  if (instagramLabel.length > 80) return null;
  const optionalSocialUrl = (key: string) => {
    const raw = companyContent[key];
    if (raw === undefined || raw === null || raw === '') return '';
    if (typeof raw !== 'string' || raw.trim().length > 500) return null;
    const socialUrl = raw.trim();
    try {
      if (new URL(socialUrl).protocol !== 'https:') return null;
    } catch {
      return null;
    }
    return socialUrl;
  };
  const instagram = optionalSocialUrl('instagram');
  const facebook = optionalSocialUrl('facebook');
  const tiktok = optionalSocialUrl('tiktok');
  const linkedin = optionalSocialUrl('linkedin');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || whatsapp.length < 8 || whatsapp.length > 15) return null;
  if ([instagram, facebook, tiktok, linkedin].some((url) => url === null)) return null;
  if (!Array.isArray(value.about.values) || value.about.values.length < 1 || value.about.values.length > 12) return null;
  const values = value.about.values.map((item) => {
    if (!isRecord(item) || typeof item.title !== 'string' || typeof item.detail !== 'string') return null;
    const title = item.title.trim();
    const detail = item.detail.trim();
    return title && title.length <= 80 && detail && detail.length <= 400 ? { title, detail } : null;
  });
  if (values.some((item) => item === null)) return null;
  if (!Array.isArray(value.services.groups) || value.services.groups.length !== 3) return null;
  const groups = value.services.groups.map((group) => {
    if (
      !isRecord(group)
      || typeof group.category !== 'string'
      || typeof group.intro !== 'string'
      || !Array.isArray(group.items)
      || group.items.length < 1
      || group.items.length > 12
    ) return null;
    const category = group.category.trim();
    const intro = group.intro.trim();
    if (!category || category.length > 120 || !intro || intro.length > 600) return null;
    const items = group.items.map((item) => {
      if (!isRecord(item) || typeof item.title !== 'string' || typeof item.detail !== 'string') return null;
      const title = item.title.trim();
      const detail = item.detail.trim();
      return title && title.length <= 120 && detail && detail.length <= 500 ? { title, detail } : null;
    });
    if (items.some((item) => item === null)) return null;
    return {
      category,
      intro,
      items: items.filter((item): item is { title: string; detail: string } => item !== null),
    };
  });
  if (groups.some((group) => group === null)) return null;
  if (!Array.isArray(value.categories) || value.categories.length < 1 || value.categories.length > 8) return null;
  const categories = value.categories.map((category) => {
    if (
      !isRecord(category)
      || typeof category.label !== 'string'
      || typeof category.type !== 'string'
      || typeof category.image !== 'string'
      || !isImageUrl(category.image)
    ) return null;
    const label = category.label.trim();
    const type = category.type.trim();
    return label && label.length <= 80 && type && type.length <= 80
      ? { label, type, image: category.image }
      : null;
  });
  if (categories.some((category) => category === null)) return null;

  return {
    hero: {
      kicker: String(value.hero.kicker).trim(),
      title: String(value.hero.title).trim(),
      emphasis: String(value.hero.emphasis).trim(),
      description: String(value.hero.description).trim(),
    },
    company: {
      email,
      whatsapp,
      instagram: instagram ?? '',
      instagramLabel,
      facebook: facebook ?? '',
      tiktok: tiktok ?? '',
      linkedin: linkedin ?? '',
      hours: String(value.company.hours).trim(),
      address: String(value.company.address).trim(),
    },
    about: {
      heading: String(value.about.heading).trim(),
      intro: String(value.about.intro).trim(),
      story: String(value.about.story).trim(),
      mission: String(value.about.mission).trim(),
      vision: String(value.about.vision).trim(),
      values: values.filter((item): item is { title: string; detail: string } => item !== null),
    },
    services: {
      intro: String(value.services.intro).trim(),
      groups: groups.filter((group): group is NonNullable<typeof group> => group !== null),
    },
    categories: categories.filter((category): category is NonNullable<typeof category> => category !== null),
  };
}

export async function readAdvisorRows(db: D1Database, activeOnly = false): Promise<AdminAdvisor[]> {
  const where = activeOnly ? "WHERE role = 'advisor' AND active = 1" : "WHERE role = 'advisor'";
  const { results } = await db.prepare(
    `SELECT id, email, name, slug, specialty, bio, languages_json, experience, whatsapp, image, active, can_edit_photo, can_edit_bio FROM team_members ${where} ORDER BY name COLLATE NOCASE`,
  ).all<{
    id: string;
    email: string;
    name: string;
    slug: string;
    specialty: string;
    bio: string;
    languages_json: string;
    experience: string;
    whatsapp: string;
    image: string;
    active: number;
    can_edit_photo: number;
    can_edit_bio: number;
  }>();
  const advisors = await Promise.all(results.map(async (row) => {
    const { results: properties } = await db.prepare(
      'SELECT slug FROM properties WHERE owner_email = ? COLLATE NOCASE AND status = ? ORDER BY updated_at DESC LIMIT 6',
    ).bind(row.email, 'published').all<{ slug: string }>();
    const languages: unknown = JSON.parse(row.languages_json);
    if (!Array.isArray(languages) || !languages.every((language) => typeof language === 'string')) {
      throw new Error(`Invalid language list for advisor ${row.id}.`);
    }
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      role: 'Asesor inmobiliario',
      specialty: row.specialty,
      bio: row.bio,
      languages,
      experience: row.experience,
      email: row.email,
      whatsapp: row.whatsapp,
      image: row.image || '/mab-logo.png',
      recentPropertySlugs: properties.map((property) => property.slug),
      active: row.active === 1,
      canEditPhoto: row.can_edit_photo === 1,
      canEditBio: row.can_edit_bio === 1,
    };
  }));
  return advisors;
}
