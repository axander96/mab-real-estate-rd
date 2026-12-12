import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft, ArrowRight, Bath, BedDouble, Check, ChevronLeft, ChevronRight,
  CarFront, Expand, MapPin, Maximize2, Share2, X,
} from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { FormattedPropertyDescription } from '../components/FormattedPropertyDescription';
import { company, formatPrice, formatPropertyLocation, whatsappUrl } from '../data';
import { submitLead } from '../lib/submitLead';
import { useCatalog } from '../CatalogContext';
import { mortgageBanks, type Property } from '../types';

function Gallery({ property }: { property: Property }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const photos = property.gallery.slice(0, 5);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'ArrowRight') setActive((current) => (current + 1) % photos.length);
      if (event.key === 'ArrowLeft') setActive((current) => (current - 1 + photos.length) % photos.length);
    };
    document.addEventListener('keydown', handleKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.classList.remove('modal-open');
    };
  }, [open, photos.length]);

  const previous = () => setActive((current) => (current - 1 + photos.length) % photos.length);
  const next = () => setActive((current) => (current + 1) % photos.length);

  return (
    <>
      <div className="detail-gallery">
        <button className="gallery-main" onClick={() => setOpen(true)} type="button" aria-label="Ampliar fotografía principal">
          <img alt={`Imagen ilustrativa ${active + 1} de ${property.title}`} src={photos[active]} />
          {property.sold && <span className="property-sold-badge">Vendida</span>}
          <span className="gallery-expand"><Expand size={16} /> Ver galería</span>
          <span className="gallery-counter">{active + 1} / {photos.length}</span>
        </button>
        <div className="gallery-thumbs">
          {photos.slice(0, 3).map((photo, index) => (
            <button key={photo} aria-label={`Ver imagen ${index + 1}`} className={index === active ? 'gallery-thumb selected' : 'gallery-thumb'} onClick={() => setActive(index)} type="button">
              <img alt="" src={photo} />
            </button>
          ))}
          {photos.length > 3 && (
            <button className="gallery-more" onClick={() => setOpen(true)} type="button">
              <img alt="" src={photos[3]} /><span>+{photos.length - 3}<small>Ver todas</small></span>
            </button>
          )}
        </div>
      </div>
      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Galería de fotografías">
          <button aria-label="Cerrar galería" className="lightbox-close" onClick={() => setOpen(false)} type="button"><X /></button>
          <button aria-label="Fotografía anterior" className="lightbox-arrow lightbox-prev" onClick={previous} type="button"><ChevronLeft /></button>
          <img alt={`Imagen ilustrativa ${active + 1} de ${property.title}`} className="lightbox-image" src={photos[active]} />
          <button aria-label="Fotografía siguiente" className="lightbox-arrow lightbox-next" onClick={next} type="button"><ChevronRight /></button>
          <span className="lightbox-count">{active + 1} / {photos.length}</span>
        </div>
      )}
    </>
  );
}

function CallIcon() {
  return (
    <svg aria-hidden="true" className="property-agent-icon" fill="currentColor" viewBox="0 0 24 24">
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg aria-hidden="true" className="property-agent-icon" fill="currentColor" viewBox="0 0 24 24">
      <path d="M4.25 5h15.5A2.25 2.25 0 0 1 22 7.25v9.5A2.25 2.25 0 0 1 19.75 19h-15.5A2.25 2.25 0 0 1 2 16.75v-9.5A2.25 2.25 0 0 1 4.25 5Z" />
      <path d="m3.5 6.75 8.5 6 8.5-6" fill="none" stroke="#f4f7fa" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  );
}

function InquiryForm({ property }: { property: Property }) {
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setFeedback('');
    setError('');
    setSubmitting(true);
    try {
      await submitLead({
        name: String(values.get('name') ?? ''),
        email: String(values.get('email') ?? ''),
        phone: String(values.get('phone') ?? ''),
        message: String(values.get('message') ?? ''),
        source: 'property',
        propertyId: property.id,
        consent: values.get('consent') === 'on',
      });
      form.reset();
      setFeedback('Recibimos tu solicitud. El equipo de MAB la revisará y te contactará.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo enviar tu solicitud.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="inquiry-form" onSubmit={submit}>
      <h3>Completa tu solicitud</h3>
      <label>Nombre completo<input autoComplete="name" name="name" required /></label>
      <label>Correo electrónico<input autoComplete="email" name="email" required type="email" /></label>
      <label>Teléfono<input autoComplete="tel" name="phone" required type="tel" /></label>
      <label>Mensaje<textarea defaultValue={`Me gustaría recibir más información sobre ${property.title}. Código de propiedad: ${property.reference}.`} name="message" rows={3} /></label>
      <label className="consent"><input name="consent" required type="checkbox" /><span>Autorizo guardar mis datos para responder a esta consulta. Solo administración tendrá acceso. <Link to="/privacidad">Política de privacidad</Link>.</span></label>
      <button className="button button-primary button-full" disabled={submitting} type="submit">{submitting ? 'Enviando…' : 'Solicitar'}</button>
      <small>Tu solicitud quedará registrada para que el equipo de MAB pueda darle seguimiento.</small>
      {feedback && <p className="form-feedback" role="status">{feedback}</p>}
      {error && <p className="form-feedback form-feedback-error" role="alert">{error}</p>}
    </form>
  );
}

export function PropertyPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { advisors, bankLinks, properties, siteContent, loading, error: catalogError } = useCatalog();
  const contact = { ...company, ...siteContent.company };
  const property = properties.find((item) => item.slug === slug);
  const [shareMessage, setShareMessage] = useState('');
  const requestedAdvisor = advisors.find((item) => item.slug === searchParams.get('advisor'));
  const advisor = property && requestedAdvisor?.recentPropertySlugs.includes(property.slug)
    ? requestedAdvisor
    : advisors.find((item) => item.recentPropertySlugs.includes(property?.slug ?? ''));

  if (!property && loading) {
    return <section className="section"><div className="container empty-state"><h1>Cargando propiedad</h1><p>Estamos consultando los detalles disponibles.</p></div></section>;
  }

  if (!property) {
    return <section className="section"><div className="container empty-state"><h1>{catalogError ? 'No se pudo cargar la propiedad' : 'Propiedad no encontrada'}</h1><p>{catalogError ?? 'Puede que el enlace no sea válido.'}</p><Link className="button button-outline" to="/propiedades"><ArrowLeft size={16} /> Volver al catálogo</Link></div></section>;
  }

  const related = properties.filter((item) => item.id !== property.id && (item.type === property.type || item.operation === property.operation));
  const bankCalculatorLinks = mortgageBanks.flatMap((bank) => {
    const href = bankLinks[bank.id]?.trim();
    return href ? [{ ...bank, href }] : [];
  });
  const advisorName = advisor?.name ?? property.advisorName ?? company.name;
  const advisorWhatsapp = advisor?.whatsapp ?? property.advisorWhatsapp ?? contact.whatsapp;
  const propertyUrl = new URL(`/propiedades/${encodeURIComponent(property.slug)}`, company.domain).toString();
  const includePropertyLink = (message: string) => `${message}\n\n${propertyUrl}`;
  const whatsappMessage = includePropertyLink(`Hola, ${advisorName}. Me interesa ${property.title} (${property.reference}).`);
  const advisorWhatsappUrl = whatsappUrl(whatsappMessage, advisorWhatsapp);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: property.title, text: property.description, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareMessage('Enlace copiado.');
      } else {
        setShareMessage('Copia el enlace desde la barra del navegador para compartirlo.');
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') setShareMessage('No se pudo compartir el enlace en este dispositivo.');
    }
  };

  return (
    <>
      <section className="detail-top">
        <div className="container">
          <div className="breadcrumbs"><Link to="/">Inicio</Link><span>/</span><Link to="/propiedades">Propiedades</Link><span>/</span><strong>{property.title}</strong></div>
          <div className="detail-heading">
            <div>
              <span className="eyebrow">{property.type} <i /> {property.operation === 'Vacacional' ? 'Alquiler vacacional' : property.operation}</span>
              <h1>{property.title}</h1>
              <p className="detail-location"><MapPin size={16} /> {formatPropertyLocation(property)}</p>
            </div>
            <div className="detail-price-block">
              <strong>{formatPrice(property)}</strong>
              <span>Ref. {property.reference}</span>
            </div>
          </div>
          <div className="detail-toolbar">
            <button className="share-button" onClick={share} type="button"><Share2 size={16} /> Compartir</button>
            {shareMessage && <span className="share-feedback" role="status">{shareMessage}</span>}
          </div>
          <Gallery property={property} />
        </div>
      </section>

      <section className="section detail-body">
        <div className="container detail-layout">
          <div className="detail-main">
            <div className="detail-stats">
              {property.bedrooms !== undefined && <div><BedDouble /><strong>{property.bedrooms}</strong><span>Habitaciones</span></div>}
              {property.bathrooms !== undefined && <div><Bath /><strong>{property.bathrooms}</strong><span>Baños</span></div>}
              {property.parking !== undefined && <div><CarFront /><strong>{property.parking}</strong><span>Parqueos</span></div>}
              <div><Maximize2 /><strong>{property.area} m²</strong><span>Superficie</span></div>
            </div>
            <div className="detail-section">
              <span className="eyebrow">Descripción</span>
              <h2>Sobre esta propiedad</h2>
              <FormattedPropertyDescription className="property-description" value={property.description} />
            </div>
            <div className="detail-section">
              <span className="eyebrow">Lo que ofrece</span>
              <h2>Características <em>destacadas</em></h2>
              <div className="amenity-list">{property.amenities.map((amenity) => <span key={amenity}><Check size={15} />{amenity}</span>)}</div>
            </div>
            {bankCalculatorLinks.length > 0 && (
              <div className="detail-section mortgage-calculators">
                <span className="eyebrow">Opciones de financiamiento</span>
                <h2>Calcula tu préstamo <em>con tu banco</em></h2>
                <p>Elige tu banco para consultar las opciones de financiamiento para esta propiedad.</p>
                <div className="mortgage-bank-list">
                  {bankCalculatorLinks.map((bank) => (
                    <a className="button button-outline" href={bank.href} key={bank.id} rel="noopener noreferrer" target="_blank">
                      {bank.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          <aside className="detail-aside">
            {advisor || property.advisorName ? (
              <section className="property-advisor-card">
                <div className="property-advisor-header">
                  {advisor?.image && <img alt={`Retrato de ${advisor.name}`} src={advisor.image} />}
                  <div>
                    <span className="property-advisor-label">Asesor responsable</span>
                    <strong>{advisorName}</strong>
                    {advisor?.role && <span className="property-advisor-role">{advisor.role}</span>}
                    {advisor && <Link to={`/asesores/${advisor.slug}`}>Ver perfil</Link>}
                  </div>
                </div>
                <div className="property-advisor-divider" />
                <h3>¿Te interesa este inmueble?</h3>
                <p>Contacta directamente al asesor que gestiona esta propiedad.</p>
                <div className="property-agent-actions">
                  <a className="property-agent-action property-agent-whatsapp" href={whatsappUrl(includePropertyLink(`Hola, quisiera hablar con ${advisorName} sobre ${property.title} (${property.reference}).`), advisorWhatsapp)} rel="noreferrer" target="_blank">
                    WhatsApp
                  </a>
                  <a className="property-agent-action property-agent-call" href={`tel:+${advisorWhatsapp.replace(/\D/g, '')}`}>
                    <CallIcon /> Llamar
                  </a>
                  <a className="property-agent-action property-agent-email" href={`mailto:${advisor?.email ?? property.advisorEmail ?? contact.email}?subject=${encodeURIComponent(`Consulta sobre ${property.title} (${property.reference}) para ${advisorName}`)}`}>
                    <MailIcon /> Correo
                  </a>
                </div>
              </section>
            ) : (
              <div className="contact-card">
                <h3>¿Te interesa este inmueble?</h3>
                <p>Comunícate con MAB para recibir orientación sobre esta propiedad.</p>
                <a className="button button-whatsapp button-full" href={whatsappUrl(includePropertyLink(`Hola, MAB REAL ESTATE RD. ${property.title} (${property.reference}) me interesa.`), contact.whatsapp)} rel="noreferrer" target="_blank">WhatsApp</a>
              </div>
            )}
            <InquiryForm property={property} />
          </aside>
        </div>
      </section>

      {related.length > 0 && <section className="section related-section"><div className="container"><div className="section-heading"><div><span className="eyebrow">Sigue explorando</span><h2>Más propiedades <em>para descubrir</em></h2></div><Link className="inline-link" to="/propiedades">Ver catálogo <ArrowRight size={16} /></Link></div><div className="property-grid">{related.slice(0, 3).map((item) => <PropertyCard key={item.id} property={item} />)}</div></div></section>}
      <a
        aria-label={`Contactar por WhatsApp con ${advisorName} sobre ${property.title}`}
        className="property-whatsapp-float"
        href={advisorWhatsappUrl}
        rel="noreferrer"
        target="_blank"
        title={`WhatsApp: ${advisorName}`}
      >
        <svg aria-hidden="true" fill="currentColor" height="27" viewBox="0 0 24 24" width="27">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.693.626.711.226 1.358.194 1.87.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.44-9.887 9.893-9.887a9.83 9.83 0 0 1 7.005 2.902 9.83 9.83 0 0 1 2.898 7.006c-.002 5.45-4.44 9.887-9.893 9.887m8.413-18.29A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c-.001 2.096.547 4.142 1.588 5.946L.057 24l6.304-1.654a11.897 11.897 0 0 0 5.684 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.406z" />
        </svg>
      </a>
    </>
  );
}
