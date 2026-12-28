import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAdminSession } from '../AdminPage';
import { AdminImagePicker } from './AdminImagePicker';

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminAdvisorProfilePage() {
  const session = useAdminSession();
  const [image, setImage] = useState(session.image ?? '');
  const [bio, setBio] = useState(session.bio ?? '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (session.role !== 'advisor' || (!session.canEditPhoto && !session.canEditBio)) return <Navigate replace to="/admin" />;

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/session', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(session.canEditPhoto ? { image } : {}),
          ...(session.canEditBio ? { bio } : {}),
        }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const result = await response.json() as { image?: unknown; bio?: unknown };
      if (session.canEditPhoto) {
        if (typeof result.image !== 'string') throw new Error('El servidor no devolvió la foto actualizada.');
        setImage(result.image);
        session.updateImage(result.image);
      }
      if (session.canEditBio) {
        if (typeof result.bio !== 'string') throw new Error('El servidor no devolvió la descripción actualizada.');
        setBio(result.bio);
        session.updateBio(result.bio);
      }
      setNotice('Perfil actualizado.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron guardar los cambios del perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div><span className="admin-eyebrow">Tu cuenta</span><h1>Mi perfil</h1><p>Actualiza la información autorizada de tu perfil público.</p></div>
      </div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}
        <form className="admin-panel admin-advisor-editor" onSubmit={save}>
          <div className="admin-panel-heading"><div><h2>Datos del perfil</h2><p>Solo puedes editar los campos autorizados por administración.</p></div></div>
          <div className="admin-form-grid">
            {session.canEditPhoto && (
              <div className="admin-field admin-field-wide">
                <AdminImagePicker
                  avatar
                  clearable
                  images={[]}
                  label={`Foto de ${session.name}`}
                  onSelect={(nextImage) => setImage(nextImage)}
                  onUploadStateChange={setUploading}
                  value={image}
                />
              </div>
            )}
            {session.canEditBio && (
              <label className="admin-field admin-field-wide">Descripción del perfil
                <textarea maxLength={1200} onChange={(event) => setBio(event.target.value)} rows={8} value={bio} />
                <small>Esta descripción aparece en tu perfil público. Puedes separar los párrafos con saltos de línea.</small>
              </label>
            )}
          </div>
          <div className="admin-form-actions">
            <button className="button button-primary" disabled={saving || uploading} type="submit"><Save size={16} /> {saving ? 'Guardando…' : uploading ? 'Subiendo imagen…' : 'Guardar cambios'}</button>
          </div>
        </form>
      </div>
    </section>
  );
}
