import { Link } from 'react-router-dom';

interface CookieNoticeProps {
  onChoose: (preference: 'accepted' | 'rejected') => void;
  storageError: string;
}

export function CookieNotice({ onChoose, storageError }: CookieNoticeProps) {
  return (
    <aside aria-labelledby="cookie-notice-title" className="cookie-notice" role="dialog">
      <div className="cookie-notice-copy">
        <span className="eyebrow">Tu privacidad importa</span>
        <h2 id="cookie-notice-title">Preferencias de cookies</h2>
        <p>Usamos almacenamiento local para recordar tu elección. Google Analytics solo se activa si aceptas; si no, el contenedor no se carga.</p>
        <Link to="/cookies">Lee la política de cookies</Link>
        {storageError && <p className="cookie-error" role="status">{storageError}</p>}
      </div>
      <div className="cookie-notice-actions">
        <button className="button button-primary" onClick={() => onChoose('accepted')} type="button">Aceptar y continuar</button>
        <button className="button button-outline" onClick={() => onChoose('rejected')} type="button">No aceptar</button>
      </div>
    </aside>
  );
}
