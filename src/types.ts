export type Operation = 'Venta' | 'Alquiler';
export type Currency = 'DOP' | 'USD';
export const HOME_PROPERTY_LIMIT = 6;
export const propertyTypes = [
  'Apartamento',
  'Casa',
  'Villa',
  'Terreno',
  'Local comercial',
  'Proyectos en planos',
] as const;
export const mortgageBanks = [
  { id: 'banreservas', label: 'Banreservas' },
  { id: 'popular', label: 'Banco Popular' },
  { id: 'coop-san-jose', label: 'Coop-San José' },
  { id: 'asociacion-cibao', label: 'Asociación Cibao' },
  { id: 'scotiabank', label: 'Scotiabank' },
  { id: 'bhd', label: 'Banco BHD' },
  { id: 'santa-cruz', label: 'Banco Santa Cruz' },
] as const;
export type MortgageBankId = typeof mortgageBanks[number]['id'];
export type MortgageBankLinks = Partial<Record<MortgageBankId, string>>;

export interface Property {
  id: string;
  slug: string;
  title: string;
  location: string;
  province: string;
  type: string;
  operation: Operation;
  price: number;
  currency: Currency;
  period?: 'mes' | 'noche';
  area: number | string;
  bedrooms?: number | string;
  bathrooms?: number | string;
  parking?: number | string;
  image: string;
  socialImage?: string;
  gallery: string[];
  description: string;
  amenities: string[];
  featured: boolean;
  sold?: boolean;
  reference: string;
  advisorName?: string;
  advisorWhatsapp?: string;
  advisorEmail?: string;
}

export interface PropertyLocationOption {
  province: string;
  location: string;
}

export interface AdminProperty extends Property {
  status: 'draft' | 'published';
  ownerEmail?: string;
}

export interface Advisor {
  id: string;
  slug: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  languages: string[];
  experience: string;
  email?: string;
  whatsapp?: string;
  image: string;
  recentPropertySlugs: string[];
}

export interface AdminAdvisor extends Advisor {
  active: boolean;
  canEditPhoto: boolean;
  canEditBio: boolean;
}

export interface AdminSession {
  email: string;
  name: string;
  role: 'admin' | 'advisor';
  image?: string;
  bio?: string;
  canEditPhoto: boolean;
  canEditBio: boolean;
}

export interface LeadSubmission {
  name: string;
  email: string;
  phone: string;
  message: string;
  source: 'contact' | 'property';
  reason?: string;
  propertyId?: string;
  consent: boolean;
}

export interface AdminLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  source: 'contact' | 'property';
  reason: string;
  propertyTitle: string | null;
  propertyReference: string | null;
  advisorName: string | null;
  consentAt: string;
  submittedAt: string;
}

export interface SiteContent {
  hero: {
    kicker: string;
    title: string;
    emphasis: string;
    description: string;
  };
  company: {
    email: string;
    whatsapp: string;
    instagram: string;
    instagramLabel: string;
    facebook: string;
    tiktok: string;
    linkedin: string;
    hours: string;
    address: string;
  };
  about: {
    heading: string;
    intro: string;
    story: string;
    mission: string;
    vision: string;
    values: Array<{ title: string; detail: string }>;
  };
  services: {
    intro: string;
    groups: Array<{
      category: string;
      intro: string;
      items: Array<{ title: string; detail: string }>;
    }>;
  };
  categories: Array<{ label: string; type: string; image: string }>;
}

export interface SearchFilters {
  operation: string;
  type: string;
  province: string;
  location: string;
  currency: string;
  min: string;
  max: string;
  keyword: string;
}
