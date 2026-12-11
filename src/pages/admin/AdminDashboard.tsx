import { useEffect, useState } from 'react';
import { ArrowRight, Building2, CircleCheck, FileEdit, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAdminSession } from '../AdminPage';
import type { AdminAdvisor, AdminProperty } from '../../types';
import { formatPropertyLocation } from '../../data';

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminDashboard() {
  const session = useAdminSession();
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [advisorCount, setAdvisorCount] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch('/api/admin/properties', { signal: controller.signal });
        if (!response.ok) throw new Error(await responseError(response));
        setProperties(await response.json() as AdminProperty[]);
        if (session.role === 'admin') {
          const advisorsResponse = await fetch('/api/admin/advisors', { signal: controller.signal });
          if (!advisorsResponse.ok) throw new Error(await responseError(advisorsResponse));
          const advisors = await advisorsResponse.json() as AdminAdvisor[];
          setAdvisorCount(advisors.filter((advisor) => advisor.active).length);
        }
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'No se pudo cargar el resumen.');
      }
    };
    void load();
    return () => controller.abort();
  }, [session.role]);

  const published = properties.filter((property) => property.status === 'published').length;
  const drafts = properties.length - published;
  const cards = [
    { label: 'Propiedades', value: properties.length, icon: Building2, tone: 'blue' },
    { label: 'Publicadas', value: published, icon: CircleCheck, tone: 'green' },
    { label: 'Borradores', value: drafts, icon: FileEdit, tone: 'gold' },
    ...(session.role === 'admin' ? [{ label: 'Asesores activos', value: advisorCount, icon: Users, tone: 'violet' }] : []),
  ];

  return (
    <section className="admin-module">
      <div className="admin-module-heading">
        <div><span className="admin-eyebrow">Resumen general</span><h1>Hola, {session.name.split(' ')[0]}</h1><p>Este es el estado actual de tu espacio de trabajo.</p></div>
        <Link className="button button-primary" to="/admin/properties"><Building2 size={16} /> Gestionar propiedades</Link>
      </div>
      {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
      <div className="admin-stat-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article className="admin-stat-card" key={label}>
            <span className={`admin-stat-icon admin-stat-${tone}`}><Icon size={20} /></span>
            <span className="admin-stat-label">{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><h2>Actividad reciente</h2><p>Últimas propiedades de tu cuenta.</p></div><Link to="/admin/properties">Ver todas <ArrowRight size={15} /></Link></div>
          {properties.length ? (
            <div className="admin-recent-list">
              {properties.slice(0, 5).map((property) => (
                <article className="admin-recent-row" key={property.id}>
                  <img alt="" src={property.image} />
                  <div><strong>{property.title}</strong><span>{property.reference} · {formatPropertyLocation(property)}</span></div>
                  <small className={`admin-status admin-status-${property.status}`}>{property.status === 'published' ? 'Publicada' : 'Borrador'}</small>
                </article>
              ))}
            </div>
          ) : <p className="admin-empty">Aún no hay propiedades. Cuando crees una ficha, aparecerá aquí.</p>}
        </section>
        <section className="admin-panel admin-quick-panel">
          <div className="admin-panel-heading"><div><h2>Accesos rápidos</h2><p>Continúa con la gestión.</p></div></div>
          <Link className="admin-quick-link" to="/admin/properties"><span className="admin-stat-icon admin-stat-blue"><Building2 size={18} /></span><span><strong>Crear propiedad</strong><small>Publica o guarda un borrador</small></span><ArrowRight size={16} /></Link>
          {session.role === 'admin' && <>
            <Link className="admin-quick-link" to="/admin/advisors"><span className="admin-stat-icon admin-stat-violet"><Users size={18} /></span><span><strong>Gestionar asesores</strong><small>Crear cuentas y permisos</small></span><ArrowRight size={16} /></Link>
            <Link className="admin-quick-link" to="/admin/content"><span className="admin-stat-icon admin-stat-gold"><FileEdit size={18} /></span><span><strong>Editar contenido</strong><small>Actualiza textos y contacto</small></span><ArrowRight size={16} /></Link>
          </>}
        </section>
      </div>
    </section>
  );
}
