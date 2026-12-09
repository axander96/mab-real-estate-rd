export type Operation = 'Venta' | 'Alquiler' | 'Vacacional';
export type Currency = 'DOP' | 'USD';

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
  area: number;
  bedrooms?: number;
  bathrooms?: number;
  parking?: number;
  image: string;
  gallery: string[];
  description: string;
  amenities: string[];
  featured: boolean;
  reference: string;
  advisorName?: string;
  advisorWhatsapp?: string;
  advisorEmail?: string;
}

export interface AdminProperty extends Property {
  status: 'draft' | 'published';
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

export interface SearchFilters {
  operation: string;
  type: string;
  location: string;
  currency: string;
  min: string;
  max: string;
  keyword: string;
}
