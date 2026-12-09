import { Link } from 'react-router-dom';
import type { Advisor } from '../types';

export function AdvisorCard({ advisor }: { advisor: Advisor }) {
  return (
    <Link aria-label={`Ver perfil de ${advisor.name}`} className="advisor-card" to={`/asesores/${advisor.slug}`}>
      <img alt={`Retrato de ${advisor.name}`} className="advisor-card-image" loading="lazy" src={advisor.image} />
      <strong>{advisor.name}</strong>
      <span className="advisor-card-role">{advisor.role}</span>
      <span className="advisor-profile-link">Ver perfil</span>
    </Link>
  );
}
