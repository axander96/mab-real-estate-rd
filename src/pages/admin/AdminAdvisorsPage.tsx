import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { FileText, Image, Mail, Pencil, Plus, Save, ShieldCheck, Trash2, X } from 'lucide-react';
import type { AdminAdvisor } from '../../types';
import { AdminImagePicker } from './AdminImagePicker';
import { uniqueImageOptions } from './adminImageOptions';

type AdvisorForm = Pick<AdminAdvisor, 'name' | 'email' | 'specialty' | 'bio' | 'experience' | 'whatsapp' | 'image' | 'active' | 'canEditPhoto' | 'canEditBio'>;
const blankAdvisor: AdvisorForm = {
  name: '',
  email: '',
  specialty: '',
  bio: '',
  experience: '',
  whatsapp: '',
  image: '',
  active: true,
  canEditPhoto: false,
  canEditBio: false,
};

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminAdvisorsPage() {
  const [advisors, setAdvisors] = useState<AdminAdvisor[]>([]);
  const [form, setForm] = useState<AdvisorForm>(blankAdvisor);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [uploadingImages, setUploadingImages] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const imageOptions = useMemo(() => uniqueImageOptions(
    advisors.map((advisor) => ({ url: advisor.image, label: `Perfil · ${advisor.name}` })),
  ), [advisors]);

  const loadAdvisors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/advisors');
      if (!response.ok) throw new Error(await responseError(response));
      setAdvisors(await response.json() as AdminAdvisor[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los asesores.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadAdvisors(); }, [loadAdvisors]);

  const updateField = <K extends keyof AdvisorForm>(key: K, value: AdvisorForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const startNew = () => {
    setForm({ ...blankAdvisor });
    setEditingId('');
    setNotice('');
  };

  const edit = (advisor: AdminAdvisor) => {
    setForm({
      name: advisor.name,
      email: advisor.email ?? '',
      specialty: advisor.specialty,
      bio: advisor.bio,
      experience: advisor.experience,
      whatsapp: advisor.whatsapp ?? '',
      image: advisor.image === '/mab-logo.png' ? '' : advisor.image,
      active: advisor.active,
      canEditPhoto: advisor.canEditPhoto,
      canEditBio: advisor.canEditBio,
    });
    setEditingId(advisor.id);
    setNotice('');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(editingId ? `/api/admin/advisors/${encodeURIComponent(editingId)}` : '/api/admin/advisors', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const savedNotice = editingId ? 'Asesor actualizado.' : 'Asesor creado y autorizado para entrar al panel.';
      setForm({ ...blankAdvisor });
      setEditingId('');
      await loadAdvisors();
      setNotice(savedNotice);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar el asesor.');
    } finally {
      setSaving(false);
    }
  };

  const deleteAdvisor = async (advisor: AdminAdvisor) => {
    if (!window.confirm(`¿Eliminar a ${advisor.name} y todas sus propiedades? Esta acción no se puede deshacer.`)) return;
    setDeletingId(advisor.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/advisors/${encodeURIComponent(advisor.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(await responseError(response));
      const result = await response.json() as { deletedProperties: number };
      if (editingId === advisor.id) {
        setForm({ ...blankAdvisor });
        setEditingId('');
      }
      setAdvisors((current) => current.filter((item) => item.id !== advisor.id));
      const propertyLabel = result.deletedProperties === 1 ? 'propiedad' : 'propiedades';
      setNotice(`Asesor eliminado junto con ${result.deletedProperties} ${propertyLabel}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo eliminar el asesor.');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div><span className="admin-eyebrow">Equipo y permisos</span><h1>Gestión de asesores</h1><p>Crea cuentas, actualiza perfiles y activa o suspende el acceso.</p></div>
        <button className="button button-primary" onClick={startNew} type="button"><Plus size={16} /> Nuevo asesor</button>
      </div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}
        <div className="admin-advisor-layout">
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Asesores</h2><p>{advisors.filter((advisor) => advisor.active).length} cuentas activas</p></div></div>
            {loading ? <p className="admin-empty">Cargando asesores…</p> : advisors.length ? (
              <div className="admin-advisor-list">
                {advisors.map((advisor) => (
                  <article className="admin-advisor-row" key={advisor.id}>
                    <img alt="" src={advisor.image} />
                    <div className="admin-advisor-copy">
                      <strong>{advisor.name}</strong>
                      <span>{advisor.email}</span>
                      <small className={advisor.active ? 'admin-status admin-status-published' : 'admin-status admin-status-draft'}>{advisor.active ? 'Acceso activo' : 'Acceso suspendido'}</small>
                    </div>
                    <div className="admin-row-actions">
                      <button aria-label={`Editar ${advisor.name}`} className="admin-icon-button" onClick={() => edit(advisor)} type="button"><Pencil size={16} /></button>
                      <button aria-label={`Eliminar ${advisor.name}`} className="admin-icon-button" disabled={Boolean(deletingId)} onClick={() => void deleteAdvisor(advisor)} title="Eliminar asesor y sus propiedades" type="button"><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="admin-empty">Todavía no hay asesores. Crea la primera cuenta desde el formulario.</p>}
          </section>

          <form className="admin-panel admin-advisor-editor" onSubmit={save}>
            <div className="admin-panel-heading"><div><h2>{editingId ? 'Editar asesor' : 'Crear asesor'}</h2><p>El correo será su usuario de acceso.</p></div>{editingId && <button aria-label="Cancelar edición" className="admin-icon-button" onClick={startNew} type="button"><X size={17} /></button>}</div>
            <div className="admin-form-grid">
              <label className="admin-field admin-field-wide">Nombre completo *<input autoComplete="name" maxLength={120} onChange={(event) => updateField('name', event.target.value)} required value={form.name} /></label>
              <label className="admin-field admin-field-wide">Correo para iniciar sesión *<input autoComplete="email" maxLength={254} onChange={(event) => updateField('email', event.target.value)} required type="email" value={form.email} /></label>
              <label className="admin-field admin-field-wide">Especialidad<input maxLength={160} onChange={(event) => updateField('specialty', event.target.value)} value={form.specialty} /></label>
              <label className="admin-field admin-field-wide">Presentación<textarea maxLength={1200} onChange={(event) => updateField('bio', event.target.value)} rows={4} value={form.bio} /></label>
              <label className="admin-field">Experiencia<input maxLength={80} onChange={(event) => updateField('experience', event.target.value)} placeholder="Ej. 5 años" value={form.experience} /></label>
              <label className="admin-field">WhatsApp<input inputMode="tel" maxLength={30} onChange={(event) => updateField('whatsapp', event.target.value)} placeholder="Ej. 18095551234" value={form.whatsapp} /></label>
              <div className="admin-field admin-field-wide">
                <AdminImagePicker
                  avatar
                  clearable
                  images={imageOptions}
                  label="Foto de perfil"
                  onSelect={(image) => updateField('image', image)}
                  onUploadStateChange={(uploading) => setUploadingImages((current) => Math.max(0, current + (uploading ? 1 : -1)))}
                  value={form.image}
                />
              </div>
            </div>
            <div className="admin-permission-card">
              <span className="admin-stat-icon admin-stat-violet"><ShieldCheck size={18} /></span>
              <span><strong>Permiso: Asesor</strong><small>Puede crear y gestionar únicamente sus propiedades.</small></span>
              <label className="admin-toggle"><input checked={form.active} onChange={(event) => updateField('active', event.target.checked)} type="checkbox" /><span>{form.active ? 'Activo' : 'Suspendido'}</span></label>
            </div>
            <div className="admin-permission-card">
              <span className="admin-stat-icon admin-stat-blue"><Image size={18} /></span>
              <span><strong>Permiso: Foto de perfil</strong><small>Puede actualizar su foto desde el panel.</small></span>
              <label className="admin-toggle"><input checked={form.canEditPhoto} onChange={(event) => updateField('canEditPhoto', event.target.checked)} type="checkbox" /><span>{form.canEditPhoto ? 'Permitido' : 'Desactivado'}</span></label>
            </div>
            <div className="admin-permission-card">
              <span className="admin-stat-icon admin-stat-gold"><FileText size={18} /></span>
              <span><strong>Permiso: Descripción del perfil</strong><small>Puede editar la descripción que aparece en su perfil público.</small></span>
              <label className="admin-toggle"><input checked={form.canEditBio} onChange={(event) => updateField('canEditBio', event.target.checked)} type="checkbox" /><span>{form.canEditBio ? 'Permitido' : 'Desactivado'}</span></label>
            </div>
            <div className="admin-form-actions">
              <button className="button button-primary" disabled={saving || uploadingImages > 0} type="submit"><Save size={16} /> {saving ? 'Guardando…' : uploadingImages ? 'Subiendo imagen…' : editingId ? 'Guardar cambios' : 'Crear cuenta'}</button>
              {editingId && <button className="button button-outline" onClick={startNew} type="button">Cancelar</button>}
            </div>
            <p className="admin-form-help"><Mail size={14} /> El asesor inicia sesión con su correo y el código de Cloudflare Access. Los cambios de permiso se aplican de inmediato.</p>
          </form>
        </div>
      </div>
    </section>
  );
}
