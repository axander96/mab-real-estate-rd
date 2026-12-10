import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useAdminSession } from '../AdminPage';
import type { AdminAdvisor, AdminProperty, Currency, Operation } from '../../types';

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
  ownerEmail: undefined,
};

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminPropertiesPage() {
  const session = useAdminSession();
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [advisors, setAdvisors] = useState<AdminAdvisor[]>([]);
  const [form, setForm] = useState<AdminProperty>(blankProperty);
  const [galleryText, setGalleryText] = useState('');
  const [amenitiesText, setAmenitiesText] = useState('');
  const [loading, setLoading] = useState(true);
  const [apiReady, setApiReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [advisorError, setAdvisorError] = useState('');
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
    void loadAdvisors();
  }, [loadAdvisors, loadProperties]);

  const setField = <K extends keyof AdminProperty>(key: K, value: AdminProperty[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const startNew = () => {
    setForm({ ...blankProperty });
    setGalleryText('');
    setAmenitiesText('');
    setNotice('');
  };

  const editProperty = (property: AdminProperty) => {
    setForm({ ...property });
    setGalleryText(property.gallery.join('\n'));
    setAmenitiesText(property.amenities.join('\n'));
    setNotice('');
  };

  const uploadImages = async (event: ChangeEvent<HTMLInputElement>, gallery = false) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;
    setError('');
    setNotice('');

    try {
      const urls: string[] = [];
      for (const file of files) {
        const body = new FormData();
        body.set('file', file);
        const response = await fetch('/api/admin/media', { method: 'POST', body });
        if (!response.ok) throw new Error(await responseError(response));
        const result = await response.json() as { url: string };
        urls.push(result.url);
      }

      if (gallery) {
        setGalleryText((current) => [...current.split('\n').filter(Boolean), ...urls].join('\n'));
      } else {
        setField('image', urls[0]);
        if (urls.length > 1) setGalleryText((current) => [...current.split('\n').filter(Boolean), ...urls.slice(1)].join('\n'));
      }
      setNotice(`${urls.length} imagen${urls.length === 1 ? '' : 'es'} cargada${urls.length === 1 ? '' : 's'} en el almacenamiento.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las imágenes.');
    }
  };

  const saveProperty = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const payload: AdminProperty = {
      ...form,
      slug: form.slug || form.title.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      gallery: galleryText.split('\n').map((url) => url.trim()).filter(Boolean),
      amenities: amenitiesText.split('\n').map((amenity) => amenity.trim()).filter(Boolean),
    };

    try {
      const response = await fetch(form.id ? `/api/admin/properties/${encodeURIComponent(form.id)}` : '/api/admin/properties', {
        method: form.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setNotice(form.id ? 'Cambios guardados.' : 'Propiedad creada.');
      setForm({ ...blankProperty });
      setGalleryText('');
      setAmenitiesText('');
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
                      <span>{property.reference} · {property.location}</span>
                      {session.role === 'admin' && <span>{property.ownerEmail ? `Asesor: ${property.ownerEmail}` : 'Sin asesor asignado'}</span>}
                      <small className={`admin-status admin-status-${property.status}`}>{property.status === 'published' ? 'Publicada' : 'Borrador'}</small>
                    </div>
                    <div className="admin-row-actions">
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
              <label className="admin-field">Referencia *<input maxLength={40} onChange={(event) => setField('reference', event.target.value)} required value={form.reference} /></label>
              <label className="admin-field">Enlace / slug<input onChange={(event) => setField('slug', event.target.value)} placeholder="Se genera del título" value={form.slug} /></label>
              <label className="admin-field">Ubicación *<input maxLength={200} onChange={(event) => setField('location', event.target.value)} required value={form.location} /></label>
              <label className="admin-field">Provincia *<input maxLength={100} onChange={(event) => setField('province', event.target.value)} required value={form.province} /></label>
              <label className="admin-field">Tipo *<input maxLength={80} onChange={(event) => setField('type', event.target.value)} required value={form.type} /></label>
              <label className="admin-field">Operación *
                <select onChange={(event) => setField('operation', event.target.value as Operation)} value={form.operation}>
                  <option value="Venta">Venta</option><option value="Alquiler">Alquiler</option><option value="Vacacional">Vacacional</option>
                </select>
              </label>
              <label className="admin-field">Precio *<input min="0" onChange={(event) => setField('price', Number(event.target.value))} required type="number" value={form.price} /></label>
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
              <label className="admin-field">Área (m²) *<input min="1" onChange={(event) => setField('area', Number(event.target.value))} required type="number" value={form.area} /></label>
              <label className="admin-field">Habitaciones<input min="0" onChange={(event) => setField('bedrooms', event.target.value === '' ? undefined : Number(event.target.value))} type="number" value={form.bedrooms ?? ''} /></label>
              <label className="admin-field">Baños<input min="0" onChange={(event) => setField('bathrooms', event.target.value === '' ? undefined : Number(event.target.value))} type="number" value={form.bathrooms ?? ''} /></label>
              <label className="admin-field">Parqueos<input min="0" onChange={(event) => setField('parking', event.target.value === '' ? undefined : Number(event.target.value))} type="number" value={form.parking ?? ''} /></label>
              <label className="admin-field">Estado *
                <select onChange={(event) => setField('status', event.target.value as AdminProperty['status'])} value={form.status}>
                  <option value="draft">Borrador</option><option value="published">Publicada</option>
                </select>
              </label>
              <label className="admin-field admin-field-wide">Descripción *<textarea maxLength={5000} onChange={(event) => setField('description', event.target.value)} required rows={4} value={form.description} /></label>
              <label className="admin-field admin-field-wide">Amenidades (una por línea)<textarea onChange={(event) => setAmenitiesText(event.target.value)} rows={3} value={amenitiesText} /></label>
              {session.role === 'admin' && <>
                <label className="admin-field admin-field-wide">Asesor responsable<input maxLength={120} onChange={(event) => setField('advisorName', event.target.value)} value={form.advisorName ?? ''} /></label>
                <label className="admin-field">WhatsApp del asesor<input inputMode="tel" maxLength={30} onChange={(event) => setField('advisorWhatsapp', event.target.value)} placeholder="Ej. 18095551234" value={form.advisorWhatsapp ?? ''} /></label>
                <label className="admin-field">Correo del asesor<input maxLength={254} onChange={(event) => setField('advisorEmail', event.target.value)} type="email" value={form.advisorEmail ?? ''} /></label>
              </>}

              <div className="admin-field admin-field-wide">
                <span>Imagen principal *</span>
                {form.image && <img className="admin-image-preview" alt="Vista previa principal" src={form.image} />}
                <label className="button button-outline admin-upload-button"><ImagePlus size={16} /> Subir imagen principal
                  <input accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImages(event)} type="file" />
                </label>
                <input aria-label="URL de la imagen principal" onChange={(event) => setField('image', event.target.value)} placeholder="O pega una URL HTTPS" required value={form.image} />
              </div>
              <div className="admin-field admin-field-wide">
                <span>Galería de imágenes</span>
                <label className="button button-outline admin-upload-button"><ImagePlus size={16} /> Subir imágenes a la galería
                  <input accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => void uploadImages(event, true)} type="file" />
                </label>
                <textarea onChange={(event) => setGalleryText(event.target.value)} placeholder="Una URL por línea" rows={3} value={galleryText} />
              </div>
              {session.role === 'admin' && <label className="admin-featured"><input checked={form.featured} onChange={(event) => setField('featured', event.target.checked)} type="checkbox" /> Mostrar entre las propiedades destacadas</label>}
            </div>

            <div className="admin-form-actions">
              <button className="button button-primary" disabled={saving} type="submit"><Save size={16} /> {saving ? 'Guardando…' : form.id ? 'Guardar cambios' : 'Crear propiedad'}</button>
              {form.id && <button className="button button-outline" onClick={startNew} type="button">Cancelar edición</button>}
            </div>
          </form>
        </div>}
      </div>
    </section>
  );
}
