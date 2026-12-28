import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Clock3, Mail, MapPin, Menu, PhoneCall, UserRoundCog, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CookieNotice } from './CookieNotice';
import { SocialLinks } from './SocialLinks';
import { company, formatPhone, whatsappUrl } from '../data';
import { useCatalog } from '../CatalogContext';

const cookiePreferenceKey = 'mab-cookie-preference-v2';
const googleTagManagerId = 'GTM-TNT5FP7G';

declare global {
  interface Window {
    dataLayer?: Array<unknown[] | Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

function updateAnalyticsConsent(granted: boolean) {
  window.gtag?.('consent', 'update', {
    analytics_storage: granted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

function clearAnalyticsCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]?.trim();
    if (!name || (name !== '_ga' && !name.startsWith('_ga_'))) continue;
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; path=/; Domain=.mabrealestaterd.com; SameSite=Lax`;
  }
}

function loadGoogleTagManager() {
  if (!/^GTM-[A-Z0-9]+$/.test(googleTagManagerId)) {
    console.error('The Google Tag Manager container ID is invalid.');
    return false;
  }

  window.dataLayer ??= [];
  window.gtag ??= (...args) => window.dataLayer?.push(args);

  const isFirstLoad = !document.querySelector('script[data-mab-gtm="true"]');
  if (isFirstLoad) {
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    const script = document.createElement('script');
    script.async = true;
    script.dataset.mabGtm = 'true';
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(googleTagManagerId)}`;
    script.onerror = () => {
      console.error('Unable to load the Google Tag Manager container.');
      script.remove();
    };
    document.head.append(script);
  }

  updateAnalyticsConsent(true);
  return isFirstLoad;
}

const links = [
  ['Propiedades', '/propiedades'],
  ['Servicios', '/servicios'],
  ['Nosotros', '/nosotros'],
  ['Asesores', '/asesores'],
  ['Contacto', '/contacto'],
];

function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link className="brand" to="/" aria-label="MAB Real Estate RD, inicio">
      <img alt="" className="brand-logo" src={footer ? '/mab-logo-white.png' : '/mab-logo.png'} />
      <span className="brand-name">
        <strong>MAB</strong>
        <span>Real Estate RD</span>
      </span>
    </Link>
  );
}

export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cookieVisible, setCookieVisible] = useState(false);
  const [cookieLoaded, setCookieLoaded] = useState(false);
  const [cookiePreference, setCookiePreference] = useState<'accepted' | 'rejected' | null>(null);
  const [cookieError, setCookieError] = useState('');
  const location = useLocation();
  const analyticsPagePath = useRef<string | null>(null);
  const { siteContent } = useCatalog();
  const contact = { ...company, ...siteContent.company };

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    try {
      const savedPreference = window.localStorage.getItem(cookiePreferenceKey);
      if (savedPreference === 'accepted' || savedPreference === 'rejected') {
        setCookiePreference(savedPreference);
        setCookieVisible(false);
      } else {
        setCookiePreference(null);
        setCookieVisible(true);
      }
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setCookiePreference(null);
      setCookieVisible(true);
      setCookieError('No pudimos leer tu preferencia guardada. Puedes elegir de nuevo.');
    } finally {
      setCookieLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!cookieLoaded) return;
    const pagePath = `${location.pathname}${location.search}`;
    if (cookiePreference === 'accepted') {
      const isFirstLoad = loadGoogleTagManager();
      if (!isFirstLoad && analyticsPagePath.current !== pagePath) {
        window.gtag?.('event', 'page_view', {
          page_path: pagePath,
          page_location: window.location.href,
          page_title: document.title,
        });
      }
      analyticsPagePath.current = pagePath;
    } else if (cookiePreference === 'rejected') {
      updateAnalyticsConsent(false);
      clearAnalyticsCookies();
      analyticsPagePath.current = null;
    }
  }, [cookieLoaded, cookiePreference, location.pathname, location.search]);

  const chooseCookiePreference = (preference: 'accepted' | 'rejected') => {
    try {
      window.localStorage.setItem(cookiePreferenceKey, preference);
      setCookiePreference(preference);
      setCookieVisible(false);
      setCookieError('');
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setCookieError('No pudimos guardar tu preferencia. Revisa la configuración de almacenamiento de tu navegador.');
    }
  };

  return (
    <>
      <div className="topline">
        <div className="container topline-inner">
          <span>Soluciones inmobiliarias en República Dominicana</span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <button
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            className="mobile-menu-button"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navegación principal">
            {links.map(([label, path]) => (
              <NavLink
                key={path}
                onClick={() => setMenuOpen(false)}
                to={path}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                {label}
              </NavLink>
            ))}
            <Link
              aria-label="Ingresar al panel de asesores y administrador"
              className="nav-login"
              onClick={() => setMenuOpen(false)}
              reloadDocument
              title="Ingresar al panel"
              to="/admin"
            >
              <UserRoundCog aria-hidden="true" size={20} />
              <span className="nav-login-label">Ingresar</span>
            </Link>
          </nav>
        </div>
      </header>
      <main key={location.pathname}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-about">
            <Brand footer />
            <p>
              Asesoría inmobiliaria y acompañamiento cercano para cuidar tu inversión en República Dominicana.
            </p>
            <p className="footer-slogan">#TuInversiónEnBuenasManos</p>
            <SocialLinks className="footer-socials" company={contact} />
          </div>
          <div className="footer-column">
            <h3>Contacto</h3>
            <a className="footer-contact-item" href={`mailto:${contact.email}`}>
              <Mail aria-hidden="true" size={15} />
              <span>{contact.email}</span>
            </a>
            <a className="footer-contact-item" href={whatsappUrl('Hola, quisiera contactar a MAB REAL ESTATE RD.', contact.whatsapp)} rel="noreferrer" target="_blank">
              <PhoneCall aria-hidden="true" size={15} />
              <span>{formatPhone(contact.whatsapp)}</span>
            </a>
            <span className="footer-contact-item"><Clock3 aria-hidden="true" size={15} /><span>{contact.hours}</span></span>
            <span className="footer-contact-item"><MapPin aria-hidden="true" size={15} /><span>{contact.address}</span></span>
          </div>
          <div className="footer-column">
            <h3>Información</h3>
            <Link to="/privacidad">Política de privacidad</Link>
            <Link to="/terminos">Términos y condiciones</Link>
            <Link to="/cookies">Política de cookies</Link>
            <button className="footer-settings" onClick={() => setCookieVisible(true)} type="button">Preferencias de cookies</button>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} MAB REAL ESTATE RD. Todos los derechos reservados.</span>
          <span>República Dominicana</span>
        </div>
      </footer>
      {cookieLoaded && cookieVisible && <CookieNotice onChoose={chooseCookiePreference} storageError={cookieError} />}
    </>
  );
}
