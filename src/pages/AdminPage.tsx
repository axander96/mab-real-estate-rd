import { useCallback, useEffect, useState } from 'react';
import { Building2, ExternalLink, FileText, Landmark, LayoutDashboard, LogOut, MessageSquareText, UserRound, Users } from 'lucide-react';
import { Link, NavLink, Navigate, Outlet, useOutletContext } from 'react-router-dom';
import type { AdminSession } from '../types';

const adminReloginUrl = '/cdn-cgi/access/logout?returnTo=https%3A%2F%2Fwww.mabrealestaterd.com%2Fadmin';
const publicLogoutUrl = '/cdn-cgi/access/logout?returnTo=https%3A%2F%2Fwww.mabrealestaterd.com%2F';

type AdminOutletContext = AdminSession & {
  updateImage: (image: string) => void;
  updateBio: (bio: string) => void;
};

async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as { error?: string } | null;
  return body?.error ?? `La solicitud falló (${response.status}).`;
}

export function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadError, setUnreadError] = useState('');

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

  const refreshUnreadCount = useCallback(async (signal: AbortSignal) => {
    const response = await fetch('/api/admin/lead-read-status', { signal });
    if (!response.ok) throw new Error(await responseError(response));
    const result = await response.json() as { unreadCount?: unknown };
    if (typeof result.unreadCount !== 'number' || !Number.isSafeInteger(result.unreadCount) || result.unreadCount < 0) {
      throw new Error('El contador de consultas devolvió un valor no válido.');
    }
    setUnreadCount(result.unreadCount);
    setUnreadError('');
  }, []);

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      void refreshUnreadCount(controller.signal).catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setUnreadError(cause instanceof Error ? cause.message : 'No se pudo actualizar el contador de consultas.');
      });
    };
    const handleReadStatusChange = () => refresh();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const interval = window.setInterval(refresh, 5000);
    window.addEventListener('lead-read-status-changed', handleReadStatusChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    refresh();
    return () => {
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener('lead-read-status-changed', handleReadStatusChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session, refreshUnreadCount]);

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
      ...(session.canEditPhoto || session.canEditBio ? [{ to: '/admin/profile', label: 'Mi perfil', icon: UserRound, end: false }] : []),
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
              {to === '/admin/contacts' && unreadCount > 0 && (
                <span aria-label={`${unreadCount} mensajes sin leer`} className="admin-nav-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
        {unreadError && <p className="admin-nav-error" role="alert">{unreadError}</p>}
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
        <main className="admin-content"><Outlet context={{
          ...session,
          updateImage: (image: string) => setSession((current) => current ? { ...current, image: image || undefined } : current),
          updateBio: (bio: string) => setSession((current) => current ? { ...current, bio } : current),
        }} /></main>
      </div>
    </div>
  );
}

export function useAdminSession() {
  return useOutletContext<AdminOutletContext>();
}

export function RequireAdmin() {
  const session = useAdminSession();
  if (session.role !== 'admin') {
    return <Navigate replace to="/admin/properties" />;
  }
  return <Outlet context={session} />;
}
