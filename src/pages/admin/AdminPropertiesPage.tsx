import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Pencil, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { useAdminSession } from '../AdminPage';
import { propertyTypes, type AdminAdvisor, type AdminProperty, type Currency, type PropertyLocationOption } from '../../types';
import { AnchoredDropdown, type AnchoredDropdownOption } from '../../components/AnchoredDropdown';
import { AdminImagePicker } from './AdminImagePicker';
import { PropertyDescriptionEditor } from './PropertyDescriptionEditor';
import { siteImageOptions, uniqueImageOptions } from './adminImageOptions';
import { dominicanProvinces } from '../../locations';
import { formatPropertyLocation } from '../../data';
import { useCatalog } from '../../CatalogContext';

const priceFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const presetAmenities = [
  'Acceso controlado',
  'Ascensor',
  'Cerca de centros médicos',
  'Cerca de la playa',
  'Cerca del aeropuerto',
  'Cerca de supermercados',
  'Cerca de universidades',
  'Cerca de los principales bancos',
  'Cerradura inteligente',
  'Gas común',
  'Gazebo',
  'Gimnasio',
  'Gimnasio al aire libre',
  'Inversor en áreas comunes',
  'Jacuzzi',
  'Picuzzi',
  'Piscina',
  'Planta eléctrica full',
  'Planta eléctrica para áreas comunes',
  'Salón de coworking',
  'Salón de conferencias',
  'Salón de eventos',
  'Seguridad 24/7',
  'Terraza',
  'Ubicación céntrica',
  'Área de BBQ',
];

function normalizeLocationValue(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
}

function normalizeAmenity(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
}

function uniqueAmenities(values: readonly string[]) {
  const seen = new Set<string>();
  return values.map((value) => value.trim()).filter((value) => {
    const normalized = normalizeAmenity(value);
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}

const blankProperty: AdminProperty = {
  id: '',
  slug: '',
  title: '',
  location: '',
  province: 'Santiago',
  type: 'Apartamento',
  operation: 'Venta',
  price: 0,
  currency: 'USD',
  area: 0,
  image: '',
  gallery: [],
  description: '',
  amenities: [],
  featured: false,
  reference: '',
  status: 'draft',
  sold: false,
  ownerEmail: undefined,
};

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

async function uploadPropertyShareImage(imageUrl: string) {
  const sourceUrl = new URL(imageUrl, window.location.href);
  const image = new Image();
  if (sourceUrl.origin !== window.location.origin) image.crossOrigin = 'anonymous';
  image.src = sourceUrl.toString();
  try {
    await image.decode();
  } catch {
    throw new Error('No se pudo preparar la portada para compartir. Verifica que la imagen se pueda cargar públicamente.');
  }

  const width = 1200;
  const height = 630;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No se pudo preparar la portada para compartir.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);

  let blob: Blob | null = null;
  for (const quality of [0.82, 0.74, 0.66, 0.58, 0.5, 0.42]) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob && blob.size <= 550 * 1024) break;
  }
  if (!blob || blob.size > 550 * 1024) {
    throw new Error('No se pudo reducir la portada al tamaño necesario para compartirla.');
  }

  const body = new FormData();
  body.set('file', new File([blob], 'property-share.jpg', { type: 'image/jpeg' }));
  const response = await fetch('/api/admin/media', { method: 'POST', body });
  if (!response.ok) throw new Error(await responseError(response));
  const result = await response.json() as { url?: unknown };
  if (typeof result.url !== 'string' || !result.url.startsWith('/api/media/')) {
    throw new Error('El servidor no devolvió una ruta de portada válida.');
  }
  return result.url;
}

export function AdminPropertiesPage() {
  const session = useAdminSession();
  const { siteContent } = useCatalog();
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [sharedLocations, setSharedLocations] = useState<PropertyLocationOption[]>([]);
  const [advisors, setAdvisors] = useState<AdminAdvisor[]>([]);
  const [form, setForm] = useState<AdminProperty>(blankProperty);
  const [galleryText, setGalleryText] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiReady, setApiReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingSoldPropertyId, setUpdatingSoldPropertyId] = useState<string | null>(null);
  const [uploadingImages, setUploadingImages] = useState(0);
  const [error, setError] = useState('');
  const [advisorError, setAdvisorError] = useState('');
  const [locationError, setLocationError] = useState('');
  const [notice, setNotice] = useState('');

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/properties');
      if (!response.ok) throw new Error(await responseError(response));
      setProperties(await response.json() as AdminProperty[]);
      setApiReady(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las propiedades.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSharedLocations = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/property-locations');
      if (!response.ok) throw new Error(await responseError(response));
      setSharedLocations(await response.json() as PropertyLocationOption[]);
      setLocationError('');
    } catch (cause) {
      setLocationError(cause instanceof Error ? cause.message : 'No se pudieron cargar los municipios existentes.');
    }
  }, []);

  const loadAdvisors = useCallback(async () => {
    if (session.role !== 'admin') return;
    try {
      const response = await fetch('/api/admin/advisors');
      if (!response.ok) throw new Error(await responseError(response));
      setAdvisors(await response.json() as AdminAdvisor[]);
      setAdvisorError('');
    } catch (cause) {
      setAdvisorError(cause instanceof Error ? cause.message : 'No se pudieron cargar los asesores.');
    }
  }, [session.role]);

  useEffect(() => {
    void loadProperties();
    void loadSharedLocations();
    void loadAdvisors();
  }, [loadAdvisors, loadProperties, loadSharedLocations]);

  const imageOptions = useMemo(() => uniqueImageOptions([
    ...siteImageOptions,
    ...properties.flatMap((property) => [
      { url: property.image, label: `${property.title} · Principal` },
      ...property.gallery.map((url, index) => ({ url, label: `${property.title} · Galería ${index + 1}` })),
    ]),
    ...advisors.map((advisor) => ({ url: advisor.image, label: `Perfil · ${advisor.name}` })),
  ]), [advisors, properties]);

  const locationOptions = useMemo(() => {
    const locations = new Map<string, string>();
    const provinceKey = normalizeLocationValue(form.province);
    const knownLocations = [
      ...properties.map(({ province, location }) => ({ province, location })),
      ...sharedLocations,
    ];
    knownLocations.forEach((propertyLocation) => {
      if (normalizeLocationValue(propertyLocation.province) !== provinceKey) return;
      const location = propertyLocation.location.trim();
      if (!location) return;
      const key = normalizeLocationValue(location);
      if (!locations.has(key)) locations.set(key, location);
    });
    return [...locations.values()].sort((a, b) => a.localeCompare(b, 'es'));
  }, [form.province, properties, sharedLocations]);
  const provinceOptions = useMemo<AnchoredDropdownOption[]>(() => [
    ...(form.province && !dominicanProvinces.some((province) => province === form.province)
      ? [{ value: form.province, label: `Provincia actual · ${form.province}` }]
      : []),
    ...dominicanProvinces.map((province) => ({ value: province, label: province })),
  ], [form.province]);
  const sharedLocationOptions = useMemo(
    () => locationOptions.map((location) => ({ value: location, label: location })),
    [locationOptions],
  );

  const propertyTypeOptions = useMemo(() => {
    const options = new Set<string>(propertyTypes);
    siteContent.categories.forEach((category) => {
      if (category.type.trim()) options.add(category.type.trim());
    });
    properties.forEach((property) => {
      if (property.type.trim()) options.add(property.type.trim());
    });
    if (form.type.trim()) options.add(form.type.trim());
    return [...options].sort((a, b) => a.localeCompare(b, 'es'));
  }, [form.type, properties, siteContent.categories]);

  const amenityOptions = useMemo(() => presetAmenities
    .filter((amenity) => !amenities.some((selected) => normalizeAmenity(selected) === normalizeAmenity(amenity)))
    .map((amenity) => ({ value: amenity, label: amenity })), [amenities]);

  const setField = <K extends keyof AdminProperty>(key: K, value: AdminProperty[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const trackImageUpload = (uploading: boolean) => {
    setUploadingImages((current) => Math.max(0, current + (uploading ? 1 : -1)));
  };

  const addGalleryImage = (url: string) => {
    setGalleryText((current) => {
      const images = current.split('\n').map((item) => item.trim()).filter(Boolean);
      return images.includes(url) ? current : [...images, url].join('\n');
    });
  };

  const removeGalleryImage = (url: string) => {
    setGalleryText((current) => current.split('\n').filter((item) => item.trim() !== url).join('\n'));
  };

  const addAmenity = (amenity: string) => {
    const value = amenity.trim();
    const normalized = normalizeAmenity(value);
    if (!normalized || amenities.some((selected) => normalizeAmenity(selected) === normalized)) return;
    if (amenities.length >= 40) {
      setError('Puedes seleccionar un máximo de 40 amenidades.');
      return;
    }
    setAmenities((current) => [...current, value]);
    setError('');
  };

  const removeAmenity = (amenity: string) => {
    setAmenities((current) => current.filter((selected) => normalizeAmenity(selected) !== normalizeAmenity(amenity)));
  };

  const startNew = () => {
    setForm({ ...blankProperty });
    setGalleryText('');
    setAmenities([]);
    setNotice('');
  };

  const editProperty = (property: AdminProperty) => {
    setForm({ ...property });
    setGalleryText(property.gallery.join('\n'));
    setAmenities(uniqueAmenities(property.amenities));
    setNotice('');
  };

  const saveProperty = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const savedProvince = properties.find((property) => property.id === form.id)?.province;
    if (
      !dominicanProvinces.some((province) => province === form.province)
      && form.province !== savedProvince
    ) {
      setError('Selecciona una provincia de las opciones disponibles.');
      return;
    }

    const payload: AdminProperty = {
      ...form,
      slug: form.slug || form.title.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      gallery: galleryText.split('\n').map((url) => url.trim()).filter(Boolean),
      amenities: uniqueAmenities(amenities),
    };
    if (!payload.image.trim()) {
      setError('Sube o selecciona una imagen principal antes de guardar la propiedad.');
      return;
    }
    if (payload.gallery.length > 20) {
      setError('La galería admite un máximo de 20 imágenes.');
      return;
    }

    setSaving(true);
    try {
      const currentProperty = properties.find((property) => property.id === form.id);
      const socialImage = !form.socialImage || currentProperty?.image !== form.image
        ? await uploadPropertyShareImage(form.image)
        : form.socialImage;
      const completePayload = { ...payload, socialImage };
      const response = await fetch(form.id ? `/api/admin/properties/${encodeURIComponent(form.id)}` : '/api/admin/properties', {
        method: form.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(completePayload),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setNotice(form.id ? 'Cambios guardados.' : 'Propiedad creada.');
      setForm({ ...blankProperty });
      setGalleryText('');
      setAmenities([]);
      await loadProperties();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la propiedad.');
    } finally {
      setSaving(false);
    }
  };

  const deleteProperty = async (property: AdminProperty) => {
    if (!window.confirm(`¿Eliminar "${property.title}"? Esta acción no se puede deshacer.`)) return;
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/properties/${encodeURIComponent(property.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(await responseError(response));
      if (form.id === property.id) startNew();
      setNotice('Propiedad eliminada.');
      await loadProperties();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo eliminar la propiedad.');
    }
  };

  const toggleSoldStatus = async (property: AdminProperty) => {
    const sold = property.sold !== true;
    setError('');
    setNotice('');
    setUpdatingSoldPropertyId(property.id);
    try {
      const response = await fetch(`/api/admin/properties/${encodeURIComponent(property.id)}/sold`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sold }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setForm((current) => current.id === property.id ? { ...current, sold } : current);
      setNotice(sold ? 'Propiedad marcada como vendida.' : 'Propiedad marcada como disponible.');
      await loadProperties();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el estado de venta.');
    } finally {
      setUpdatingSoldPropertyId(null);
    }
  };

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div>
          <span className="admin-eyebrow">Inventario inmobiliario</span>
          <h1>Gestión de propiedades</h1>
          <p>Administra publicaciones, precios, imágenes y responsables.</p>
        </div>
        <button className="button button-primary admin-new-property-button" onClick={startNew} type="button"><Plus size={16} /> Nueva propiedad</button>
      </div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        {advisorError && <p className="admin-message admin-message-error" role="alert">{advisorError}</p>}
        {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}

        {!apiReady ? (
          <div className="admin-unavailable">{loading ? 'Cargando propiedades…' : 'No se pudo conectar con el panel. Revisa tu acceso e inténtalo de nuevo.'}</div>
        ) : <div className="admin-layout">
          <section className="admin-list">
            <div className="admin-section-heading">
              <div><h2>Propiedades</h2><span>{properties.length} en total</span></div>
              <button className="button button-primary admin-mobile-new" onClick={startNew} type="button"><Plus size={16} /> Nueva</button>
            </div>
            {loading ? <p className="admin-empty">Cargando propiedades…</p> : properties.length ? (
              <div className="admin-property-list">
                {properties.map((property) => (
                  <article className="admin-property-row" key={property.id}>
                    <img alt="" src={property.image} />
                    <div className="admin-property-copy">
                      <strong>{property.title}</strong>
                      <span>{property.reference} · {formatPropertyLocation(property)}</span>
                      {session.role === 'admin' && <span>{property.ownerEmail ? `Asesor: ${property.ownerEmail}` : 'Sin asesor asignado'}</span>}
                      <small className={`admin-status admin-status-${property.status}`}>{property.status === 'published' ? 'Publicada' : 'Borrador'}</small>
                      {property.sold && <small className="admin-status admin-status-sold">Vendida</small>}
                    </div>
                    <div className="admin-row-actions">
                      {property.status === 'published' && (
                        <button
                          aria-label={property.sold ? `Marcar ${property.title} como disponible` : `Marcar ${property.title} como vendida`}
                          disabled={updatingSoldPropertyId === property.id}
                          onClick={() => void toggleSoldStatus(property)}
                          title={property.sold ? 'Marcar como disponible' : 'Marcar como vendida'}
                          type="button"
                        >
                          {property.sold ? <RotateCcw size={16} /> : <CheckCircle2 size={16} />}
                        </button>
                      )}
                      <button aria-label={`Editar ${property.title}`} onClick={() => editProperty(property)} type="button"><Pencil size={16} /></button>
                      <button aria-label={`Eliminar ${property.title}`} onClick={() => void deleteProperty(property)} type="button"><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="admin-empty">Aún no hay propiedades. Crea una ficha para comenzar.</p>}
          </section>

          <form className="admin-editor" onSubmit={saveProperty}>
            <div className="admin-section-heading">
              <div><h2>{form.id ? 'Editar propiedad' : 'Nueva propiedad'}</h2><span>Los campos con * son obligatorios</span></div>
              {form.id && <button aria-label="Dejar de editar" className="admin-icon-button" onClick={startNew} type="button"><X size={18} /></button>}
            </div>

            <div className="admin-form-grid">
              {session.role === 'admin' ? (
                <label className="admin-field admin-field-wide">Asesor asignado
                  <select
                    onChange={(event) => {
                      const advisor = advisors.find((item) => item.email === event.target.value);
                      setField('ownerEmail', advisor?.email);
                      if (advisor) {
                        setField('advisorName', advisor.name);
                        setField('advisorEmail', advisor.email);
                        setField('advisorWhatsapp', advisor.whatsapp ?? '');
                      }
                    }}
                    value={form.ownerEmail ?? ''}
                  >
                    <option value="">Sin asignar</option>
                    {form.ownerEmail && !advisors.some((advisor) => advisor.email === form.ownerEmail && advisor.active)
                      && <option value={form.ownerEmail}>Asesor inactivo · {form.ownerEmail}</option>}
                    {advisors.filter((advisor) => advisor.active).map((advisor) => <option key={advisor.id} value={advisor.email}>{advisor.name} · {advisor.email}</option>)}
                  </select>
                </label>
              ) : (
                <div className="admin-assignment-note admin-field-wide">Esta propiedad quedará asignada a tu cuenta y solo tú y administración podrán gestionarla.</div>
              )}
              <label className="admin-field admin-field-wide">Título *<input maxLength={160} onChange={(event) => setField('title', event.target.value)} required value={form.title} /></label>
              <label className="admin-field">Referencia *
                <span className="admin-reference-field">
                  <span aria-hidden="true">MAB-</span>
                  <input
                    autoCapitalize="characters"
                    maxLength={36}
                    onChange={(event) => setField('reference', `MAB-${event.target.value.replace(/[^a-z0-9-]/gi, '').toUpperCase()}`)}
                    required
                    value={form.reference.replace(/^MAB-/i, '').replace(/[^a-z0-9-]/gi, '').toUpperCase()}
                  />
                </span>
              </label>
              <label className="admin-field">Enlace / slug<input onChange={(event) => setField('slug', event.target.value)} placeholder="Se genera del título" value={form.slug} /></label>
              <label className="admin-field">Provincia *
                <AnchoredDropdown
                  ariaLabel="Provincia"
                  onChange={(province) => setForm((current) => ({ ...current, province, location: '' }))}
                  options={provinceOptions}
                  placeholder="Selecciona una provincia"
                  required
                  value={form.province}
                />
              </label>
              <label className="admin-field">Sector / municipio *
                <AnchoredDropdown
                  allowCustom
                  ariaLabel="Sector / municipio"
                  maxLength={200}
                  onChange={(location) => setField('location', location)}
                  options={sharedLocationOptions}
                  placeholder="Escribe o elige un municipio"
                  required
                  value={form.location}
                />
                {locationError && <small className="admin-field-help" role="alert">{locationError}</small>}
              </label>
              <label className="admin-field">Tipo *
                <select onChange={(event) => setField('type', event.target.value)} required value={form.type}>
                  <option value="">Selecciona un tipo</option>
                  {propertyTypeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
              <div className="admin-field">
                <span>Operación *</span>
                <div aria-label="Operación" className="operation-toggle" role="group">
                  <button aria-pressed={form.operation === 'Venta'} onClick={() => setField('operation', 'Venta')} type="button">Comprar</button>
                  <button aria-pressed={form.operation === 'Alquiler'} onClick={() => setField('operation', 'Alquiler')} type="button">Alquilar</button>
                </div>
              </div>
              <label className="admin-field">Precio *<input inputMode="numeric" min="0" onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '');
                setField('price', digits ? Number(digits) : 0);
              }} required type="text" value={form.price ? priceFormatter.format(form.price) : ''} /></label>
              <label className="admin-field">Moneda *
                <select onChange={(event) => setField('currency', event.target.value as Currency)} value={form.currency}>
                  <option value="USD">USD</option><option value="DOP">DOP</option>
                </select>
              </label>
              <label className="admin-field">Período de precio
                <select onChange={(event) => setField('period', event.target.value ? event.target.value as 'mes' | 'noche' : undefined)} value={form.period ?? ''}>
                  <option value="">No aplica</option><option value="mes">Por mes</option><option value="noche">Por noche</option>
                </select>
              </label>
              <label className="admin-field">Área (m²) *<input autoComplete="off" maxLength={60} onChange={(event) => setField('area', event.target.value)} placeholder="Ej. 120.5 / 85" required type="text" value={form.area} /></label>
              <label className="admin-field">Habitaciones<input maxLength={20} onChange={(event) => setField('bedrooms', event.target.value || undefined)} placeholder="Ej. 3, 3.5 o 3/2" type="text" value={form.bedrooms ?? ''} /></label>
              <label className="admin-field">Baños<input maxLength={20} onChange={(event) => setField('bathrooms', event.target.value || undefined)} placeholder="Ej. 2, 2.5 o 3/2" type="text" value={form.bathrooms ?? ''} /></label>
              <label className="admin-field">Parqueos<input maxLength={20} onChange={(event) => setField('parking', event.target.value || undefined)} placeholder="Ej. 2 o 3/2" type="text" value={form.parking ?? ''} /></label>
              <label className="admin-field">Estado *
                <select onChange={(event) => setField('status', event.target.value as AdminProperty['status'])} value={form.status}>
                  <option value="draft">Borrador</option><option value="published">Publicada</option>
                </select>
              </label>
              <div className="admin-field admin-field-wide">
                <span>Descripción *</span>
                <PropertyDescriptionEditor value={form.description} onChange={(description) => setField('description', description)} />
              </div>
              <div className="admin-field admin-field-wide">
                <span>Amenidades (selecciona o escribe una nueva)</span>
                <AnchoredDropdown
                  allowCustom
                  ariaLabel="Buscar o añadir amenidad"
                  isCustomValueAllowed={(value) => !amenities.some((selected) => normalizeAmenity(selected) === normalizeAmenity(value))}
                  maxLength={100}
                  onChange={addAmenity}
                  options={amenityOptions}
                  placeholder="Busca o escribe una amenidad"
                  value=""
                />
                <div aria-label="Amenidades seleccionadas" aria-live="polite" className="admin-amenities-list" role="list">
                  {amenities.length ? amenities.map((amenity) => (
                    <div className="admin-amenity-row" key={normalizeAmenity(amenity)} role="listitem">
                      <span>{amenity}</span>
                      <button aria-label={`Quitar amenidad ${amenity}`} className="admin-icon-button" onClick={() => removeAmenity(amenity)} type="button"><X size={15} /></button>
                    </div>
                  )) : <p className="admin-amenities-empty">Las amenidades que agregues aparecerán aquí, una por línea.</p>}
                </div>
                <small className="admin-field-help">Puedes seleccionar hasta 40 amenidades. Las repetidas no se agregan.</small>
              </div>
              {session.role === 'admin' && (form.ownerEmail ? (
                <p className="admin-field-help admin-field-wide">El nombre, WhatsApp y correo del asesor se completan automáticamente con el perfil seleccionado.</p>
              ) : <>
                <label className="admin-field admin-field-wide">Asesor responsable<input maxLength={120} onChange={(event) => setField('advisorName', event.target.value)} value={form.advisorName ?? ''} /></label>
                <label className="admin-field">WhatsApp del asesor<input inputMode="tel" maxLength={30} onChange={(event) => setField('advisorWhatsapp', event.target.value)} placeholder="Ej. 18095551234" value={form.advisorWhatsapp ?? ''} /></label>
                <label className="admin-field">Correo del asesor<input maxLength={254} onChange={(event) => setField('advisorEmail', event.target.value)} type="email" value={form.advisorEmail ?? ''} /></label>
              </>)}

              <div className="admin-field admin-field-wide">
                <AdminImagePicker
                  images={imageOptions}
                  label="Imagen principal *"
                  onSelect={(image) => setField('image', image)}
                  onUploadStateChange={trackImageUpload}
                  value={form.image}
                />
              </div>
              <div className="admin-field admin-field-wide">
                <AdminImagePicker
                  images={imageOptions}
                  label="Añadir imágenes a la galería (máximo 20)"
                  multipleUpload
                  onSelect={addGalleryImage}
                  onRemoveSelectedImage={removeGalleryImage}
                  onUploadStateChange={trackImageUpload}
                  selectedImages={galleryText.split('\n').map((url) => url.trim()).filter(Boolean)}
                />
              </div>
              {session.role === 'admin' && <div className="admin-featured-wrap"><label className="admin-featured"><input checked={form.featured} onChange={(event) => setField('featured', event.target.checked)} type="checkbox" /> Fijar en la página de inicio</label><small>Las propiedades fijadas permanecen; los espacios restantes se completan con las más recientes. Máximo 6 fijas.</small></div>}
            </div>

            <div className="admin-form-actions">
              <button className="button button-primary" disabled={saving || uploadingImages > 0} type="submit"><Save size={16} /> {saving ? 'Guardando…' : uploadingImages ? 'Subiendo imágenes…' : form.id ? 'Guardar cambios' : 'Crear propiedad'}</button>
              {form.id && <button className="button button-outline" onClick={startNew} type="button">Cancelar edición</button>}
            </div>
          </form>
        </div>}
      </div>
    </section>
  );
}
