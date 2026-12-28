import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { company, gmailComposeUrl, whatsappUrl } from '../data';
import { useCatalog } from '../CatalogContext';
import type { Property } from '../types';

export function AdvisorPage() {
  const { slug } = useParams();
  const { advisors, properties, siteContent } = useCatalog();
  const contact = { ...company, ...siteContent.company };
  const advisor = advisors.find((item) => item.slug === slug);

  if (!advisor) {
    return (
      <section className="section">
        <div className="container empty-state">
          <h1>Perfil no disponible</h1>
          <p>Este asesor no está disponible en el directorio actual.</p>
          <Link className="button button-outline" to="/asesores"><ArrowLeft size={16} /> Volver al equipo</Link>
        </div>
      </section>
    );
  }

  const recentProperties = advisor.recentPropertySlugs
    .map((propertySlug) => properties.find((property) => property.slug === propertySlug))
    .filter((property): property is Property => property !== undefined)
    .slice(0, 6);

  return (
    <>
      <section className="advisor-profile-hero">
        <div className="container advisor-profile-content">
          <img alt={`Retrato de ${advisor.name}`} className="advisor-profile-image" src={advisor.image} />
          <div className="advisor-profile-copy">
            <h1>{advisor.name}</h1>
            <p className="advisor-role">{advisor.role}</p>
            <p className="advisor-specialty">{advisor.specialty}</p>
            <div className="advisor-details">
              <span>{advisor.languages.join(' · ')}</span>
              <span>{advisor.experience}</span>
            </div>
            <p className="advisor-bio">{advisor.bio}</p>
            <div className="advisor-contact-actions">
              <a
                className="button button-whatsapp"
                href={whatsappUrl(`Hola, quisiera comunicarme con ${advisor.name} para recibir orientación inmobiliaria.`, advisor.whatsapp || contact.whatsapp)}
                rel="noreferrer"
                target="_blank"
              >
                Contactar por WhatsApp
              </a>
              <a className="button button-outline" href={gmailComposeUrl(advisor.email ?? contact.email, `Consulta para ${advisor.name}`)} rel="noopener noreferrer" target="_blank">
                Enviar correo
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="section advisor-inventory">
        <div className="container">
          <div className="section-heading">
            <div>
              <h2>Propiedades de<br /><em>{advisor.name}</em></h2>
            </div>
            <p>Conoce algunas de sus publicaciones más recientes.</p>
          </div>
          {recentProperties.length > 0 ? (
            <>
              <div className="property-grid">
                {recentProperties.map((property) => <PropertyCard advisor={advisor} key={property.id} property={property} />)}
              </div>
              <div className="advisor-inventory-action">
                <Link className="button button-outline" to={`/propiedades?advisor=${encodeURIComponent(advisor.slug)}`}>
                  Ver todas las propiedades de {advisor.name} <ArrowRight size={16} />
                </Link>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>Este asesor aún no tiene propiedades publicadas.</p>
              <Link className="button button-outline" to="/asesores"><ArrowLeft size={16} /> Volver al equipo</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
