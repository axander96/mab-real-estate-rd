import { Link } from 'react-router-dom';

interface CookieNoticeProps {
  onAccept: () => void;
  storageError: string;
}

export function CookieNotice({ onAccept, storageError }: CookieNoticeProps) {
  return (
    <aside aria-labelledby="cookie-notice-title" className="cookie-notice" role="dialog">
      <div className="cookie-notice-copy">
        <span className="eyebrow">Tu privacidad importa</span>
        <h2 id="cookie-notice-title">Preferencias de cookies</h2>
        <p>Guardamos tu elección en este navegador para recordar este aviso. No usamos cookies de analítica ni publicidad. Algunas imágenes se cargan desde Unsplash.</p>
        <Link to="/cookies">Lee la política de cookies</Link>
        {storageError && <p className="cookie-error" role="status">{storageError}</p>}
      </div>
      <button className="button button-primary" onClick={onAccept} type="button">Aceptar y continuar</button>
    </aside>
  );
}
