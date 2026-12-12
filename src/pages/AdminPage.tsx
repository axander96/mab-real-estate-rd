import { useEffect, useState } from 'react';
import { Building2, ExternalLink, FileText, Landmark, LayoutDashboard, LogOut, MessageSquareText, Users } from 'lucide-react';
import { Link, NavLink, Navigate, Outlet, useOutletContext } from 'react-router-dom';
import type { AdminSession } from '../types';

const adminReloginUrl = '/cdn-cgi/access/logout?returnTo=https%3A%2F%2Fwww.mabrealestaterd.com%2Fadmin';
const publicLogoutUrl = '/cdn-cgi/access/logout?returnTo=https%3A%2F%2Fwww.mabrealestaterd.com%2F';

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/session', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json() as Promise<AdminSession>;
      })
      .then(setSession)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(
          cause instanceof TypeError
            ? 'No se pudo conectar con Cloudflare Access. Intenta iniciar sesión de nuevo. Si el problema continúa, revisa que las rutas /admin y /api/admin/* estén protegidas por la misma aplicación de Access.'
            : cause instanceof Error ? cause.message : 'No se pudo validar el acceso.',
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  if (loading) {
    return <main className="admin-gate"><span className="admin-brand-mark">MAB</span><p>Verificando el acceso seguro…</p></main>;
  }
  if (!session) {
    return (
      <main className="admin-gate">
        <span className="admin-brand-mark">MAB</span>
        <h1>Acceso al panel</h1>
        <p role="alert">{error || 'No tienes permiso para entrar a este panel.'}</p>
        <a className="button button-outline" href={adminReloginUrl}>Volver a iniciar sesión</a>
      </main>
    );
  }

  const links = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/properties', label: 'Propiedades', icon: Building2, end: false },
    ...(session.role === 'admin' ? [
      { to: '/admin/advisors', label: 'Asesores', icon: Users, end: false },
      { to: '/admin/bank-links', label: 'Enlaces bancarios', icon: Landmark, end: false },
      { to: '/admin/contacts', label: 'Contactos', icon: MessageSquareText, end: false },
      { to: '/admin/content', label: 'Contenido del sitio', icon: FileText, end: false },
    ] : [
      { to: '/admin/contacts', label: 'Consultas', icon: MessageSquareText, end: false },
    ]),
  ];

  return (
    <div className={`admin-shell admin-shell-${session.role}`}>
      <aside className="admin-sidebar">
        <Link aria-label="MAB, inicio del panel" className="admin-brand" to="/admin">
          <img alt="" className="admin-brand-logo" src="/mab-logo-white.png" />
          <span><strong>REAL ESTATE RD</strong><small>Panel de gestión</small></span>
        </Link>
        <div className="admin-user-card">
          {session.image ? (
            <img alt="" className="admin-user-avatar admin-user-avatar-photo" src={session.image} />
          ) : (
            <span className="admin-user-avatar">{session.name.trim().charAt(0).toUpperCase()}</span>
          )}
          <span><strong>{session.name}</strong><small>{session.role === 'admin' ? 'Administrador' : 'Asesor'}</small></span>
        </div>
        <span className="admin-nav-label">MENÚ PRINCIPAL</span>
        <nav aria-label="Navegación administrativa" className="admin-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`} end={end} key={to} to={to}>
              <Icon aria-hidden="true" size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link className="admin-nav-link" to="/"><ExternalLink aria-hidden="true" size={18} /><span>Ver sitio público</span></Link>
          <a className="admin-nav-link" href={publicLogoutUrl}><LogOut aria-hidden="true" size={18} /><span>Cerrar sesión</span></a>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-topbar-title">MAB REAL ESTATE RD</span><span className="admin-topbar-subtitle">Administración segura</span></div>
          <span className={`admin-role-badge admin-role-${session.role}`}>{session.role === 'admin' ? 'Administrador' : 'Asesor'}</span>
        </header>
        <main className="admin-content"><Outlet context={session} /></main>
      </div>
    </div>
  );
}

export function useAdminSession() {
  return useOutletContext<AdminSession>();
}

export function RequireAdmin() {
  const session = useAdminSession();
  if (session.role !== 'admin') {
    return <Navigate replace to="/admin/properties" />;
  }
  return <Outlet context={session} />;
}
