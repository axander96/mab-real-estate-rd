import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAdminSession } from '../AdminPage';
import { AdminImagePicker } from './AdminImagePicker';

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminAdvisorPhotoPage() {
  const session = useAdminSession();
  const [image, setImage] = useState(session.image ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (session.role !== 'advisor' || !session.canEditPhoto) return <Navigate replace to="/admin" />;

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/session', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const result = await response.json() as { image?: unknown };
      if (typeof result.image !== 'string') throw new Error('El servidor no devolvió la foto actualizada.');
      setImage(result.image);
      session.updateImage(result.image);
      setNotice('Foto de perfil actualizada.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la foto de perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div><span className="admin-eyebrow">Tu cuenta</span><h1>Mi foto de perfil</h1><p>Actualiza la imagen que aparece en tu perfil público.</p></div>
      </div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}
        <form className="admin-panel admin-advisor-editor" onSubmit={save}>
          <div className="admin-panel-heading"><div><h2>Foto de perfil</h2><p>Solo puedes cambiar tu imagen; los demás datos los gestiona administración.</p></div></div>
          <AdminImagePicker
            avatar
            clearable
            images={[]}
            label={`Imagen de ${session.name}`}
            onSelect={(nextImage) => setImage(nextImage)}
            onUploadStateChange={setUploading}
            value={image}
          />
          <div className="admin-form-actions">
            <button className="button button-primary" disabled={saving || uploading} type="submit"><Save size={16} /> {saving ? 'Guardando…' : uploading ? 'Subiendo imagen…' : 'Guardar foto'}</button>
          </div>
        </form>
      </div>
    </section>
  );
}
