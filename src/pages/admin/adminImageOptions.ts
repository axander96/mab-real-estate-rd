import { photoSet } from '../../data';
import { defaultSiteContent } from '../../siteContent';
import type { AdminImageOption } from './AdminImagePicker';

export const siteImageOptions: AdminImageOption[] = [
  { url: photoSet.home, label: 'Casa de portada' },
  { url: photoSet.interior, label: 'Interior residencial' },
  { url: photoSet.apartment, label: 'Apartamento' },
  { url: photoSet.villa, label: 'Villa' },
  { url: photoSet.pool, label: 'Piscina' },
  { url: photoSet.kitchen, label: 'Cocina' },
  { url: photoSet.room, label: 'Habitación' },
  { url: photoSet.terrace, label: 'Terraza' },
  { url: photoSet.office, label: 'Oficina' },
  { url: photoSet.officeTwo, label: 'Espacio comercial' },
  { url: photoSet.land, label: 'Terreno' },
  { url: photoSet.landTwo, label: 'Paisaje' },
  { url: photoSet.tower, label: 'Torre residencial' },
  { url: photoSet.building, label: 'Edificio' },
  ...defaultSiteContent.categories.map((category) => ({
    url: category.image,
    label: `Categoría · ${category.label}`,
  })),
];

export function uniqueImageOptions(images: readonly AdminImageOption[]): AdminImageOption[] {
  const seen = new Set<string>();
  return images.filter((image) => {
    if (!image.url || seen.has(image.url)) return false;
    seen.add(image.url);
    return true;
  });
}
