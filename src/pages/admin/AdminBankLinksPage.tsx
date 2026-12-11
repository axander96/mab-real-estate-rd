import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { mortgageBanks, type MortgageBankLinks } from '../../types';

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminBankLinksPage() {
  const [links, setLinks] = useState<MortgageBankLinks>({});
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/bank-links', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json() as Promise<MortgageBankLinks>;
      })
      .then((loadedLinks) => {
        setLinks(loadedLinks);
        setReady(true);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los enlaces bancarios.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const response = await fetch('/api/admin/bank-links', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ links }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setLinks(await response.json() as MortgageBankLinks);
      setNotice('Los enlaces se guardaron y se mostrarán en todas las propiedades.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron guardar los enlaces bancarios.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div><span className="admin-eyebrow">Configuración del sitio</span><h1>Enlaces bancarios</h1><p>Configura una sola vez los enlaces para calcular préstamos; se aplicarán a todas las propiedades.</p></div>
      </div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}
        {loading ? <p className="admin-empty">Cargando enlaces bancarios…</p> : !ready ? <p className="admin-empty">No se pueden editar los enlaces hasta que se cargue la configuración.</p> : (
          <form className="admin-content-form" onSubmit={save}>
            <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Calculadoras de préstamos</h2><p>Deja vacío cualquier banco que no quieras mostrar en las páginas públicas.</p></div></div>
              <div className="admin-bank-link-grid">
                {mortgageBanks.map((bank) => (
                  <label className="admin-field" key={bank.id}>{bank.label}
                    <input
                      autoComplete="url"
                      maxLength={2048}
                      onChange={(event) => setLinks((current) => ({ ...current, [bank.id]: event.target.value }))}
                      placeholder="https://"
                      type="url"
                      value={links[bank.id] ?? ''}
                    />
                  </label>
                ))}
              </div>
              <div className="admin-form-actions">
                <button className="button button-primary" disabled={saving} type="submit"><Save size={16} /> {saving ? 'Guardando…' : 'Guardar enlaces'}</button>
              </div>
            </section>
          </form>
        )}
      </div>
    </section>
  );
}
