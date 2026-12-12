import { Check, House } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { PropertySearch } from '../components/PropertySearch';
import { AdvisorCard } from '../components/AdvisorCard';
import { company, photoSet, whatsappUrl } from '../data';
import { useCatalog } from '../CatalogContext';
import { HOME_PROPERTY_LIMIT, type SearchFilters } from '../types';

export function HomePage() {
  const navigate = useNavigate();
  const { advisors, properties, siteContent, error: catalogError, loading } = useCatalog();
  const fixedProperties = properties.filter((property) => property.featured);
  const recentProperties = properties.filter((property) => !property.featured);
  const featuredProperties = [...fixedProperties, ...recentProperties].slice(0, HOME_PROPERTY_LIMIT);
  const goToSearch = (filters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    navigate(`/propiedades${params.size ? `?${params.toString()}` : ''}`);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-photo" role="img" aria-label="Arquitectura residencial de estilo contemporáneo" />
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="hero-kicker">{siteContent.hero.kicker}</span>
            <h1>{siteContent.hero.title} <em>{siteContent.hero.emphasis}</em></h1>
            <p>{siteContent.hero.description}</p>
            <div className="hero-actions">
              <Link className="button button-gold" to="/propiedades">Explorar propiedades</Link>
            </div>
          </div>
          <div className="hero-search">
            <PropertySearch onSearch={goToSearch} properties={properties} types={siteContent.categories.map((category) => category.type)} />
          </div>
        </div>
      </section>

      <section className="section section-properties">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Catálogo inmobiliario</span>
              <h2>Encuentra el espacio<br /><em>que estás buscando</em></h2>
            </div>
          </div>
          {catalogError && <p className="catalog-error" role="alert">{catalogError}</p>}
          {featuredProperties.length ? (
            <div className="property-grid">{featuredProperties.map((property) => <PropertyCard key={property.id} property={property} />)}</div>
          ) : (
            <div className="listing-empty">
              <div><span className="eyebrow">Atención personalizada</span><h3>{loading ? 'Cargando propiedades' : catalogError ? 'No se pudo cargar el catálogo' : 'Estamos actualizando nuestro catálogo'}</h3><p>{loading ? 'Estamos consultando las propiedades disponibles.' : 'Escríbenos y te ayudaremos a consultar las opciones disponibles según lo que necesitas.'}</p></div>
              <a className="button button-primary" href={whatsappUrl(`Hola, ${company.name}. Me gustaría consultar por propiedades disponibles.`, siteContent.company.whatsapp)} rel="noreferrer" target="_blank">Consultar disponibilidad</a>
            </div>
          )}
          <div className="home-catalog-action">
            <Link className="button button-outline" to="/propiedades">Ver catálogo</Link>
          </div>
        </div>
      </section>

      <section className="category-section">
        <div className="container">
          <div className="section-heading section-heading-light">
            <div><span className="eyebrow eyebrow-gold">Encuentra tu estilo</span><h2>Explora por tipo<br /><em>de propiedad</em></h2></div>
            <p>Un buen espacio acompaña la vida que quieres construir.</p>
          </div>
          <div className="category-grid">
            {siteContent.categories.map((category) => (
              <Link key={category.label} className="category-card" to={`/propiedades?type=${encodeURIComponent(category.type)}`}>
                <img alt="" loading="lazy" src={category.image} />
                <span className="category-label">{category.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {advisors.length > 0 && (
        <section className="section advisors-preview">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Nuestro equipo</span>
                <h2>Conoce a nuestros<br /><em>asesores</em></h2>
                <p className="advisor-preview-description">Profesionales disponibles para acompañarte en cada etapa del proceso.</p>
              </div>
            </div>
            <div className="advisor-grid">
              {advisors.map((advisor) => <AdvisorCard advisor={advisor} key={advisor.id} />)}
            </div>
            <div className="advisor-preview-action">
              <Link className="button button-outline" to="/asesores">Ver todo el equipo</Link>
            </div>
          </div>
        </section>
      )}

      <section className="section service-preview">
        <div className="container service-preview-grid">
          <div className="service-photo-wrap">
            <img alt="Interior residencial de inspiración contemporánea" loading="lazy" src={photoSet.interior} />
            <div className="service-photo-caption"><House size={18} /><span>Más que encontrar un espacio,<br /><strong>cuidamos lo que construyes.</strong></span></div>
          </div>
          <div className="service-preview-copy">
            <span className="eyebrow">MAB, contigo en cada etapa</span>
            <h2>Tu propiedad merece<br /><em>una atención integral</em></h2>
            <p>{siteContent.services.intro}</p>
            <ul className="check-list">
              <li><Check size={16} /> Asesoría inmobiliaria personalizada</li>
              <li><Check size={16} /> Administración y cuidado local</li>
              <li><Check size={16} /> Diseño, mantenimiento y renovación</li>
            </ul>
            <Link className="button button-outline" to="/servicios">Conoce nuestros servicios</Link>
          </div>
        </div>
      </section>

      <section className="about-strip">
        <div className="container about-strip-inner">
          <div><span className="eyebrow eyebrow-gold">Una relación que continúa</span><h2>Tu inversión merece<br /><em>estar en buenas manos</em></h2></div>
          <p>{siteContent.about.intro}</p>
          <Link className="button button-gold" to="/contacto">Hablemos de tus planes</Link>
        </div>
      </section>

    </>
  );
}
