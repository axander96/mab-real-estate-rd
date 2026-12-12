import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Mail, Phone, Trash2 } from 'lucide-react';
import { useAdminSession } from '../AdminPage';
import type { AdminLead } from '../../types';

interface LeadsPageResponse {
  items: AdminLead[];
  total: number;
  page: number;
  pageSize: number;
}

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-DO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function AdminLeadsPage() {
  const { role } = useAdminSession();
  const isAdmin = role === 'admin';
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');

  const loadLeads = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/leads?page=${requestedPage}`);
      if (!response.ok) throw new Error(await responseError(response));
      const result = await response.json() as LeadsPageResponse;
      setLeads(result.items);
      setTotal(result.total);
      setPageSize(result.pageSize);
      if (result.items.length) {
        const readResponse = await fetch('/api/admin/lead-read-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ leadIds: result.items.map((lead) => lead.id) }),
        });
        if (!readResponse.ok) throw new Error(await responseError(readResponse));
        window.dispatchEvent(new Event('lead-read-status-changed'));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las consultas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadLeads(page); }, [loadLeads, page]);

  const removeLead = async (lead: AdminLead) => {
    if (!window.confirm(`¿Eliminar la consulta de ${lead.name}? Esta acción no se puede deshacer.`)) return;
    setDeletingId(lead.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/leads/${encodeURIComponent(lead.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error(await responseError(response));
      const nextPage = leads.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage === page) await loadLeads(page);
      else setPage(nextPage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo eliminar el contacto.');
    } finally {
      setDeletingId('');
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div>
          <span className="admin-eyebrow">{isAdmin ? 'Solicitudes recibidas' : 'Mensajes de tus propiedades'}</span>
          <h1>{isAdmin ? 'Contactos' : 'Consultas'}</h1>
          <p>{isAdmin ? 'Consultas enviadas desde los formularios del sitio.' : 'Mensajes enviados por clientes interesados en las propiedades que tienes asignadas.'}</p>
        </div>
      </div>
      <div className="admin-module-body">
        {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
        <div className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>{isAdmin ? 'Bandeja de contactos' : 'Bandeja de consultas'}</h2>
              <p>{total} {isAdmin
                ? total === 1 ? 'consulta recibida' : 'consultas recibidas'
                : total === 1 ? 'consulta de una propiedad asignada' : 'consultas de propiedades asignadas'}</p>
            </div>
          </div>
          {loading && !leads.length ? <p className="admin-empty">Cargando consultas…</p> : null}
          {!loading && !leads.length && !error ? <p className="admin-empty">{isAdmin ? 'Todavía no hay consultas recibidas.' : 'Todavía no hay consultas de tus propiedades.'}</p> : null}
          {leads.length > 0 && (
            <div className="admin-lead-list">
              {leads.map((lead) => (
                <article className="admin-lead-card" key={lead.id}>
                  <div className="admin-lead-header">
                    <div>
                      <span className="admin-lead-type">{lead.source === 'property' ? 'Formulario de consulta de propiedad' : 'Formulario general de contacto'}</span>
                      <h2>{lead.name}</h2>
                      <time dateTime={lead.submittedAt}>Recibida: {formatDate(lead.submittedAt)}</time>
                    </div>
                    {isAdmin && (
                      <button
                        aria-label={`Eliminar consulta de ${lead.name}`}
                        className="admin-icon-button"
                        disabled={deletingId !== ''}
                        onClick={() => void removeLead(lead)}
                        title="Eliminar consulta"
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={15} />
                      </button>
                    )}
                  </div>
                  <div className="admin-lead-details">
                    <a href={`mailto:${lead.email}`}><Mail aria-hidden="true" size={14} /> {lead.email}</a>
                    <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`}><Phone aria-hidden="true" size={14} /> {lead.phone}</a>
                  </div>
                  {lead.source === 'property' ? (
                    <>
                      <p className="admin-lead-property">Propiedad consultada: {lead.propertyTitle ?? 'No disponible'}{lead.propertyReference ? ` · Ref. ${lead.propertyReference}` : ''}</p>
                      <p className="admin-lead-property">Asesor asignado: {lead.advisorName ?? 'Sin asesor asignado'}</p>
                    </>
                  ) : (
                    <p className="admin-lead-property">Motivo: {lead.reason}</p>
                  )}
                  <p className="admin-lead-message"><strong>Mensaje</strong>{lead.message || 'Sin mensaje adicional.'}</p>
                  <p className="admin-lead-property">Autorización registrada: {formatDate(lead.consentAt)}</p>
                </article>
              ))}
            </div>
          )}
        </div>
        {total > pageSize && (
          <nav aria-label="Paginación de contactos" className="admin-lead-pagination">
            <button className="button button-outline" disabled={page <= 1 || loading} onClick={() => setPage((current) => current - 1)} type="button"><ChevronLeft size={15} /> Anterior</button>
            <span>Página {page} de {pageCount}</span>
            <button className="button button-outline" disabled={page >= pageCount || loading} onClick={() => setPage((current) => current + 1)} type="button">Siguiente <ChevronRight size={15} /></button>
          </nav>
        )}
      </div>
    </section>
  );
}
