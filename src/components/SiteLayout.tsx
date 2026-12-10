import { useEffect, useState } from 'react';
import { Clock3, Instagram, Mail, MapPin, Menu, PhoneCall, UserRoundCog, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CookieNotice } from './CookieNotice';
import { company, formatPhone, whatsappUrl } from '../data';
import { useCatalog } from '../CatalogContext';

const cookiePreferenceKey = 'mab-cookie-preference-v1';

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
  const [cookieError, setCookieError] = useState('');
  const location = useLocation();
  const { siteContent } = useCatalog();
  const contact = { ...company, ...siteContent.company };

  useEffect(() => {
    try {
      setCookieVisible(window.localStorage.getItem(cookiePreferenceKey) !== 'accepted');
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      setCookieVisible(true);
      setCookieError('No pudimos leer la preferencia guardada. Puedes continuar y volver a aceptar el aviso.');
    } finally {
      setCookieLoaded(true);
    }
  }, []);

  const acceptCookies = () => {
    try {
      window.localStorage.setItem(cookiePreferenceKey, 'accepted');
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
              aria-label="Acceso para asesores y administrador"
              className="nav-login"
              onClick={() => setMenuOpen(false)}
              title="Acceso para asesores y administrador"
              to="/admin/login"
            >
              <UserRoundCog aria-hidden="true" size={20} />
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
            <a
              aria-label={`Instagram ${contact.instagramLabel}`}
              className="footer-social"
              href={contact.instagram}
              rel="noreferrer"
              target="_blank"
              title="Instagram"
            >
              <Instagram aria-hidden="true" size={20} />
            </a>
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
      {cookieLoaded && cookieVisible && <CookieNotice onAccept={acceptCookies} storageError={cookieError} />}
    </>
  );
}
