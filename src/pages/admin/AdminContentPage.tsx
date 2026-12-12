import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { defaultSiteContent } from '../../siteContent';
import type { SiteContent } from '../../types';
import { AdminImagePicker } from './AdminImagePicker';
import { siteImageOptions, uniqueImageOptions } from './adminImageOptions';

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminContentPage() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const imageOptions = useMemo(() => uniqueImageOptions([
    ...siteImageOptions,
    ...content.categories.map((category) => ({ url: category.image, label: `Categoría · ${category.label}` })),
  ]), [content.categories]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/content', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json() as Promise<SiteContent>;
      })
      .then(setContent)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'No se pudo cargar el contenido.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const setField = <S extends keyof SiteContent, K extends keyof SiteContent[S]>(
    section: S,
    key: K,
    value: SiteContent[S][K],
  ) => {
    setContent((current) => ({
      ...current,
      [section]: { ...current[section], [key]: value },
    }));
  };

  const updateValue = (index: number, field: 'title' | 'detail', value: string) => {
    setContent((current) => ({
      ...current,
      about: {
        ...current.about,
        values: current.about.values.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
      },
    }));
  };

  const updateGroup = (index: number, field: 'category' | 'intro', value: string) => {
    setContent((current) => ({
      ...current,
      services: {
        ...current.services,
        groups: current.services.groups.map((group, groupIndex) => groupIndex === index ? { ...group, [field]: value } : group),
      },
    }));
  };

  const updateServiceItem = (groupIndex: number, itemIndex: number, field: 'title' | 'detail', value: string) => {
    setContent((current) => ({
      ...current,
      services: {
        ...current.services,
        groups: current.services.groups.map((group, currentGroupIndex) => currentGroupIndex === groupIndex
          ? {
            ...group,
            items: group.items.map((item, currentItemIndex) => currentItemIndex === itemIndex ? { ...item, [field]: value } : item),
          }
          : group),
      },
    }));
  };

  const updateCategory = (index: number, field: 'label' | 'type' | 'image', value: string) => {
    setContent((current) => ({
      ...current,
      categories: current.categories.map((category, categoryIndex) => categoryIndex === index ? { ...category, [field]: value } : category),
    }));
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (content.categories.some((category) => !category.image.trim())) {
      setError('Sube o selecciona una imagen para cada categoría antes de guardar.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setContent(await response.json() as SiteContent);
      setNotice('El contenido se guardó y ya se refleja en el sitio.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar el contenido.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <section className="admin-module"><p className="admin-empty">Cargando contenido del sitio…</p></section>;

  return (
    <section className="admin-module">
      <div className="admin-module-heading"><div><span className="admin-eyebrow">Editor del sitio</span><h1>Contenido de la página</h1><p>Actualiza textos principales y datos de contacto sin modificar el código.</p></div></div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}
        <form className="admin-content-form" onSubmit={save}>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Portada</h2><p>Mensaje principal de la página de inicio.</p></div></div>
            <div className="admin-form-grid">
              <label className="admin-field admin-field-wide">Frase superior<input maxLength={120} onChange={(event) => setField('hero', 'kicker', event.target.value)} required value={content.hero.kicker} /></label>
              <label className="admin-field">Título<input maxLength={180} onChange={(event) => setField('hero', 'title', event.target.value)} required value={content.hero.title} /></label>
              <label className="admin-field">Énfasis del título<input maxLength={160} onChange={(event) => setField('hero', 'emphasis', event.target.value)} required value={content.hero.emphasis} /></label>
              <label className="admin-field admin-field-wide">Descripción<textarea maxLength={600} onChange={(event) => setField('hero', 'description', event.target.value)} required rows={3} value={content.hero.description} /></label>
            </div>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Datos de la empresa</h2><p>Información que aparece en el encabezado, pie y contacto.</p></div></div>
            <div className="admin-form-grid">
              <label className="admin-field">Correo<input autoComplete="email" maxLength={254} onChange={(event) => setField('company', 'email', event.target.value)} required type="email" value={content.company.email} /></label>
              <label className="admin-field">WhatsApp<input inputMode="tel" maxLength={30} onChange={(event) => setField('company', 'whatsapp', event.target.value)} required value={content.company.whatsapp} /></label>
              <label className="admin-field">Instagram (URL, opcional)<input maxLength={500} onChange={(event) => setField('company', 'instagram', event.target.value)} type="url" value={content.company.instagram} /></label>
              <label className="admin-field">Usuario de Instagram (opcional)<input maxLength={80} onChange={(event) => setField('company', 'instagramLabel', event.target.value)} value={content.company.instagramLabel} /></label>
              <label className="admin-field">Facebook (URL, opcional)<input maxLength={500} onChange={(event) => setField('company', 'facebook', event.target.value)} placeholder="https://facebook.com/..." type="url" value={content.company.facebook} /></label>
              <label className="admin-field">TikTok (URL, opcional)<input maxLength={500} onChange={(event) => setField('company', 'tiktok', event.target.value)} placeholder="https://tiktok.com/@..." type="url" value={content.company.tiktok} /></label>
              <label className="admin-field">LinkedIn (URL, opcional)<input maxLength={500} onChange={(event) => setField('company', 'linkedin', event.target.value)} placeholder="https://linkedin.com/..." type="url" value={content.company.linkedin} /></label>
              <label className="admin-field">Horario de atención<input maxLength={120} onChange={(event) => setField('company', 'hours', event.target.value)} required value={content.company.hours} /></label>
              <label className="admin-field">Dirección<input maxLength={200} onChange={(event) => setField('company', 'address', event.target.value)} required value={content.company.address} /></label>
            </div>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Nosotros y servicios</h2><p>Textos institucionales principales.</p></div></div>
            <div className="admin-form-grid">
              <label className="admin-field admin-field-wide">Título de “Nosotros”<input maxLength={180} onChange={(event) => setField('about', 'heading', event.target.value)} required value={content.about.heading} /></label>
              <label className="admin-field admin-field-wide">Introducción<textarea maxLength={600} onChange={(event) => setField('about', 'intro', event.target.value)} required rows={2} value={content.about.intro} /></label>
              <label className="admin-field admin-field-wide">Historia<textarea maxLength={2500} onChange={(event) => setField('about', 'story', event.target.value)} required rows={4} value={content.about.story} /></label>
              <label className="admin-field">Misión<textarea maxLength={1200} onChange={(event) => setField('about', 'mission', event.target.value)} required rows={4} value={content.about.mission} /></label>
              <label className="admin-field">Visión<textarea maxLength={1200} onChange={(event) => setField('about', 'vision', event.target.value)} required rows={4} value={content.about.vision} /></label>
            </div>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Valores de MAB</h2><p>Principios que aparecen en la página “Nosotros”.</p></div></div>
            <div className="admin-editable-list">
              {content.about.values.map((item, index) => (
                <div className="admin-editable-row" key={`value-${index}`}>
                  <label className="admin-field">Valor<input maxLength={80} onChange={(event) => updateValue(index, 'title', event.target.value)} required value={item.title} /></label>
                  <label className="admin-field">Descripción<input maxLength={400} onChange={(event) => updateValue(index, 'detail', event.target.value)} required value={item.detail} /></label>
                  <button aria-label={`Eliminar valor ${item.title || index + 1}`} className="admin-icon-button" disabled={content.about.values.length <= 1} onClick={() => setContent((current) => ({ ...current, about: { ...current.about, values: current.about.values.filter((_, itemIndex) => itemIndex !== index) } }))} type="button"><Trash2 size={15} /></button>
                </div>
              ))}
              <button className="admin-add-row" disabled={content.about.values.length >= 12} onClick={() => setContent((current) => ({ ...current, about: { ...current.about, values: [...current.about.values, { title: '', detail: '' }] } }))} type="button"><Plus size={15} /> Añadir valor</button>
            </div>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Servicios</h2><p>Edita categorías y publicaciones de la página de servicios.</p></div></div>
            <label className="admin-field admin-field-wide admin-services-intro">Introducción de servicios<textarea maxLength={600} onChange={(event) => setField('services', 'intro', event.target.value)} required rows={2} value={content.services.intro} /></label>
            <div className="admin-service-groups">
              {content.services.groups.map((group, groupIndex) => (
                <fieldset className="admin-service-group" key={`service-group-${groupIndex}`}>
                  <legend>Grupo {groupIndex + 1}</legend>
                  <div className="admin-form-grid">
                    <label className="admin-field admin-field-wide">Categoría<input maxLength={120} onChange={(event) => updateGroup(groupIndex, 'category', event.target.value)} required value={group.category} /></label>
                    <label className="admin-field admin-field-wide">Descripción<textarea maxLength={600} onChange={(event) => updateGroup(groupIndex, 'intro', event.target.value)} required rows={2} value={group.intro} /></label>
                  </div>
                  <div className="admin-editable-list">
                    {group.items.map((item, itemIndex) => (
                      <div className="admin-service-item" key={`service-${groupIndex}-${itemIndex}`}>
                        <label className="admin-field">Servicio<input maxLength={120} onChange={(event) => updateServiceItem(groupIndex, itemIndex, 'title', event.target.value)} required value={item.title} /></label>
                        <label className="admin-field">Descripción<textarea maxLength={500} onChange={(event) => updateServiceItem(groupIndex, itemIndex, 'detail', event.target.value)} required rows={2} value={item.detail} /></label>
                        <button aria-label={`Eliminar ${item.title || 'servicio'}`} className="admin-icon-button" disabled={group.items.length <= 1} onClick={() => setContent((current) => ({ ...current, services: { ...current.services, groups: current.services.groups.map((currentGroup, currentGroupIndex) => currentGroupIndex === groupIndex ? { ...currentGroup, items: currentGroup.items.filter((_, index) => index !== itemIndex) } : currentGroup) } }))} type="button"><Trash2 size={15} /></button>
                      </div>
                    ))}
                    <button className="admin-add-row" disabled={group.items.length >= 12} onClick={() => setContent((current) => ({ ...current, services: { ...current.services, groups: current.services.groups.map((currentGroup, currentGroupIndex) => currentGroupIndex === groupIndex ? { ...currentGroup, items: [...currentGroup.items, { title: '', detail: '' }] } : currentGroup) } }))} type="button"><Plus size={15} /> Añadir servicio</button>
                  </div>
                </fieldset>
              ))}
            </div>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Explora por tipo</h2><p>El título aparece en la tarjeta; el tipo solo se usa para filtrar propiedades.</p></div></div>
            <div className="admin-editable-list">
              {content.categories.map((category, index) => (
                <div className="admin-editable-row admin-category-row" key={`category-${index}`}>
                  <label className="admin-field">Título visible en la tarjeta<input maxLength={80} onChange={(event) => updateCategory(index, 'label', event.target.value)} required value={category.label} /></label>
                  <label className="admin-field">Tipo usado para filtrar<input maxLength={80} onChange={(event) => updateCategory(index, 'type', event.target.value)} required value={category.type} /></label>
                  <AdminImagePicker
                    images={imageOptions}
                    label={`Imagen de ${category.label || `categoría ${index + 1}`} *`}
                    onSelect={(image) => updateCategory(index, 'image', image)}
                    onUploadStateChange={(uploading) => setUploadingImages((current) => Math.max(0, current + (uploading ? 1 : -1)))}
                    value={category.image}
                  />
                  <button aria-label={`Eliminar categoría ${category.label}`} className="admin-icon-button" disabled={content.categories.length <= 1} onClick={() => setContent((current) => ({ ...current, categories: current.categories.filter((_, itemIndex) => itemIndex !== index) }))} type="button"><Trash2 size={15} /></button>
                </div>
              ))}
              <button className="admin-add-row" disabled={content.categories.length >= 8} onClick={() => setContent((current) => ({ ...current, categories: [...current.categories, { label: '', type: '', image: '' }] }))} type="button"><Plus size={15} /> Añadir tipo</button>
            </div>
          </section>
          <div className="admin-form-actions"><button className="button button-primary" disabled={saving || uploadingImages > 0} type="submit"><Save size={16} /> {saving ? 'Guardando…' : uploadingImages ? 'Subiendo imágenes…' : 'Guardar cambios'}</button></div>
        </form>
      </div>
    </section>
  );
}
