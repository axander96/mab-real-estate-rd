import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AdminPage() {
  return (
    <section className="admin-preview">
      <div className="container">
        <div className="admin-access-card">
          <span className="admin-lock"><LockKeyhole size={23} /></span>
          <span className="eyebrow">Acceso para el equipo</span>
          <h1>Administración privada</h1>
          <p>El acceso al panel se habilitará cuando estén configurados el inicio de sesión seguro y los permisos del equipo.</p>
          <Link className="button button-primary" to="/contacto">Contactar a MAB <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
