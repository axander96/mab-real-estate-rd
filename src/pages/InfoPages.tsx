import { useState, type FormEvent } from 'react';
import {
  ArrowRight, ArrowUpRight, Building2, Clock3, Compass, Mail, MapPin, Paintbrush,
  PhoneCall, ShieldCheck, Sparkles, Target, Users, Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdvisorCard } from '../components/AdvisorCard';
import { SocialLinks } from '../components/SocialLinks';
import { company, formatPhone, photoSet, whatsappUrl } from '../data';
import { submitContactEmail } from '../lib/submitContactEmail';
import { submitLead } from '../lib/submitLead';
import { useCatalog } from '../CatalogContext';

function PageIntro({ label, title, emphasis, description }: { label: string; title: string; emphasis: string; description: string }) {
  return (
    <section className="page-banner">
      <div className="container page-banner-content">
        <div className="breadcrumbs"><Link to="/">Inicio</Link><span>/</span><strong>{label}</strong></div>
        {emphasis && <span className="eyebrow eyebrow-gold">{label}</span>}
        <h1 className={emphasis ? undefined : 'page-banner-title-gold'}>
          {title}{emphasis && <><br /><em>{emphasis}</em></>}
        </h1>
        <p>{description}</p>
      </div>
    </section>
  );
}

export function ServicesPage() {
  const icons = [Compass, ShieldCheck, Paintbrush];
  const { siteContent } = useCatalog();
  return (
    <>
      <PageIntro label="Servicios" title="Soluciones para cada" emphasis="etapa de tu inversión" description={siteContent.services.intro} />
      <section className="section services-page">
        <div className="container">
          {siteContent.services.groups.map((group, index) => {
            const Icon = icons[index];
            return (
              <section className="service-group" key={group.category}>
                <div className="service-group-heading">
                  <span className="service-group-icon"><Icon size={21} /></span>
                  <div><h2>{group.category}</h2><p>{group.intro}</p></div>
                </div>
                <div className="service-items">
                  {group.items.map(({ title, detail }) => (
                    <a
                      aria-label={`Consultar sobre ${title}`}
                      className="service-item"
                      href={whatsappUrl(`Hola, MAB REAL ESTATE RD. Quisiera recibir información sobre ${title}.`, siteContent.company.whatsapp)}
                      key={title}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <h3>{title}</h3>
                      <p>{detail}</p>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
          <div className="services-note">
            <div><Wrench size={20} /><Paintbrush size={20} /><Sparkles size={20} /></div>
            <p>También coordinamos servicios complementarios de plomería, electricidad, pintura, ebanistería y reparación de filtraciones.</p>
            <Link className="button button-outline" to="/contacto">Solicitar orientación <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
      <section className="about-strip"><div className="container about-strip-inner"><div><span className="eyebrow eyebrow-gold">Hablemos de tu próximo paso</span><h2>Una asesoría cercana,<br /><em>desde donde estés</em></h2></div><p>Ya sea que vivas en República Dominicana o en el exterior, estamos listos para escucharte.</p><Link className="button button-gold" to="/contacto">Contactar a MAB <ArrowUpRight size={16} /></Link></div></section>
    </>
  );
}

export function AboutPage() {
  const { siteContent } = useCatalog();
  return (
    <>
      <PageIntro label="Nosotros" title={siteContent.about.heading} emphasis="" description={siteContent.about.intro} />
      <section className="section story-section">
        <div className="container story-grid">
          <div className="story-image"><img alt="Interior residencial de inspiración para diseño y arquitectura" loading="lazy" src={photoSet.interior} /><span>Espacios con potencial</span></div>
          <div className="story-copy">
            <span className="eyebrow">Nuestra historia</span>
            <h2>Un espacio puede ser<br /><em>el comienzo de algo</em></h2>
            <p>Mi interés por la arquitectura y mi formación en decoración de interiores me enseñaron a ver el potencial de cada espacio. Hace ocho años llevé esa mirada al mundo inmobiliario, y de esa experiencia nació MAB Real Estate &amp; More.</p>
            <p>{siteContent.about.story}</p>
            <div className="signature"><span className="signature-line" /><div><strong>America Burgos</strong><span>Advisor · MAB REAL ESTATE RD</span></div></div>
          </div>
        </div>
      </section>
      <section className="mission-section"><div className="container mission-grid"><article><Target /><span className="eyebrow eyebrow-gold">Nuestra misión</span><h2>Servicio con propósito</h2><p>{siteContent.about.mission}</p></article><article><Compass /><span className="eyebrow eyebrow-gold">Nuestra visión</span><h2>Confianza que inspira</h2><p>{siteContent.about.vision}</p></article></div></section>
      <section className="section values-section"><div className="container"><div className="section-heading"><div><span className="eyebrow">Lo que nos guía</span><h2>Nuestros valores,<br /><em>en cada detalle</em></h2></div></div><div className="values-grid">{siteContent.about.values.map(({ title, detail }) => <article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div></div></section>
    </>
  );
}

export function AdvisorsPage() {
  const { advisors } = useCatalog();
  return (
    <>
      <PageIntro label="Asesores" title="Atención personal," emphasis="a tu manera" description="Conoce al equipo que puede acompañarte en cada etapa de tu proceso inmobiliario." />
      <section className="section advisors-directory">
        <div className="container">
          {advisors.length > 0 ? (
            <div className="advisor-grid">
              {advisors.map((advisor) => <AdvisorCard advisor={advisor} key={advisor.id} />)}
            </div>
          ) : (
            <div className="advisor-note">
              <span className="advisor-monogram">M</span>
              <span className="eyebrow">Equipo MAB</span>
              <h2>Estamos preparando<br /><em>nuestro directorio</em></h2>
              <p>Por ahora, puedes contactar directamente a MAB REAL ESTATE RD. Te orientaremos sobre el servicio adecuado y la persona que dará seguimiento a tu consulta.</p>
              <Link className="button button-primary" to="/contacto">Contactar al equipo <ArrowRight size={16} /></Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function ContactRequestForm() {
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const consent = data.get('consent') === 'on';
    if (!consent) {
      setError('Debes marcar la casilla de autorización para enviar tu consulta.');
      return;
    }
    const lead = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''),
      reason: String(data.get('reason') ?? ''),
      message: String(data.get('message') ?? ''),
    };
    setFeedback('');
    setError('');
    setSubmitting(true);
    let requestSaved = false;
    try {
      await submitLead({
        ...lead,
        source: 'contact',
        consent,
      });
      requestSaved = true;
      await submitContactEmail(lead);
      form.reset();
      setFeedback('Recibimos tu mensaje. El equipo de MAB te contactará pronto.');
    } catch (cause) {
      if (requestSaved) {
        form.reset();
        const detail = cause instanceof Error ? ` Detalle: ${cause.message}` : '';
        setError(`Tu consulta quedó registrada, pero no se pudo enviar el aviso por correo. El equipo puede verla en su bandeja administrativa; no es necesario enviarla de nuevo.${detail}`);
      } else {
        setError(cause instanceof Error ? cause.message : 'No se pudo enviar tu mensaje.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <div><span className="eyebrow">Cuéntanos qué necesitas</span><h2>Estamos para <em>escucharte</em></h2><p>Completa estos datos y te contactaremos.</p></div>
      <div className="form-row"><label>Nombre completo<input autoComplete="name" name="name" required /></label><label>Correo electrónico<input autoComplete="email" name="email" required type="email" /></label></div>
      <div className="form-row"><label>Teléfono<input autoComplete="tel" name="phone" required type="tel" /></label><label>Motivo de contacto<select name="reason" required defaultValue=""><option disabled value="">Selecciona un motivo</option><option>Comprar una propiedad</option><option>Vender una propiedad</option><option>Alquilar una propiedad</option><option>Administración de propiedades</option><option>Inversiones inmobiliarias</option><option>Diseño y mantenimiento</option><option>Solicitar asesoría</option><option>Otros</option></select></label></div>
      <label>Mensaje<textarea name="message" placeholder="¿Cómo podemos ayudarte?" required rows={4} /></label>
      <label className="consent"><input name="consent" required type="checkbox" /><span>Autorizo guardar mis datos y compartirlos con FormSubmit para enviar esta consulta por correo. <Link to="/privacidad">Política de privacidad</Link>.</span></label>
      <button className="button button-primary" disabled={submitting} type="submit">{submitting ? 'Enviando…' : 'Enviar mensaje'}</button>
      <small className="form-privacy">Tus datos se utilizarán únicamente para responder y dar seguimiento a tu consulta.</small>
      {feedback && <p className="form-feedback form-feedback-success" role="status">{feedback}</p>}
      {error && <p className="form-feedback form-feedback-error" role="alert">{error}</p>}
    </form>
  );
}

export function ContactPage() {
  const { siteContent } = useCatalog();
  const contact = { ...company, ...siteContent.company };
  const hasSocialLinks = [contact.instagram, contact.facebook, contact.tiktok, contact.linkedin]
    .some((url) => url.trim() !== '');
  return (
    <>
      <PageIntro label="Contacto" title="Contáctanos" emphasis="" description="Cuéntanos qué necesitas. Nuestro equipo está disponible para orientarte en tus planes inmobiliarios." />
      <section className="section contact-page"><div className="container contact-layout">
        <div className="contact-details">
          <h2>Una conversación<br /><em>puede ser el inicio</em></h2>
          <p>Llámanos, escríbenos o déjanos tu consulta. Nuestro equipo te responderá pronto.</p>
          <a className="contact-detail" href={`tel:+${contact.whatsapp}`}><span><PhoneCall /></span><div><small>Llámanos</small><strong>{formatPhone(contact.whatsapp)}</strong></div></a>
          <a className="contact-detail" href={`mailto:${contact.email}`}><span><Mail /></span><div><small>Correo electrónico</small><strong>{contact.email}</strong></div></a>
          {hasSocialLinks && <div className="contact-social">
            <span><Users /></span>
            <div>
              <small>Síguenos</small>
              <SocialLinks className="contact-social-links" company={contact} />
            </div>
          </div>}
          <div className="contact-detail contact-static"><span><Clock3 /></span><div><small>Horario de atención</small><strong>{contact.hours}</strong></div></div>
          <div className="contact-detail contact-static"><span><MapPin /></span><div><small>Dirección</small><strong>{contact.address}</strong></div></div>
          <div className="contact-detail contact-static"><span><Building2 /></span><div><small>RNC</small><strong>133627711</strong></div></div>
        </div>
        <ContactRequestForm />
      </div></section>
    </>
  );
}

const legalContent = {
  privacy: {
    label: 'Privacidad',
    title: 'Tu información',
    emphasis: 'merece cuidado',
    description: 'Te contamos de forma clara qué información recibimos cuando contactas a MAB REAL ESTATE RD.',
    sections: [
      ['Quién responde', 'MAB REAL ESTATE RD atiende las consultas relacionadas con este sitio. Para cualquier pregunta sobre privacidad, escribe a Contacto@mabrealestaterd.com.'],
      ['Qué información puedes compartir', 'Si nos contactas, puedes compartir tu nombre, correo, teléfono, el servicio o inmueble que te interesa y el mensaje que decidas enviar. Evita incluir información sensible que no sea necesaria para atender tu consulta.'],
      ['Cómo usamos tus datos', 'Usamos la información para responderte, orientarte sobre servicios inmobiliarios y dar seguimiento a la conversación que tú inicies. No utilizamos tus datos para enviarte promociones sin que lo solicites.'],
      ['Mensajes y formularios', 'Al enviar un formulario de contacto o de consulta de una propiedad, los datos que proporciones se guardan en la base de datos de MAB para poder responder y dar seguimiento a tu solicitud. En el formulario general de Contacto, también se envían a través de FormSubmit al correo de MAB para notificar al equipo. El registro incluye el motivo o la propiedad consultada y la fecha de autorización. No utilizamos estos datos para enviarte promociones.'],
      ['Con quién se comparte', 'No vendemos tus datos. Los registros de formularios son accesibles al personal administrador autorizado de MAB. FormSubmit procesa los datos del formulario general de Contacto para entregarlos por correo; el proveedor aplica sus propios términos y políticas. Si aceptas la analítica, Google recibe datos técnicos y de uso mediante Google Tag Manager y Google Analytics para medir el uso del sitio; si la rechazas, el contenedor no se carga. Si decides continuar por WhatsApp, Instagram o correo, el proveedor de ese servicio procesa la información bajo sus propios términos y políticas. El alojamiento y los proveedores técnicos pueden tratar datos básicos de conexión para servir y proteger el sitio.'],
      ['Conservación y seguridad', 'MAB conserva los registros solo durante el tiempo necesario para responder y atender la relación que hayas solicitado, o por el periodo que exija una obligación aplicable. El acceso a los registros está restringido al personal administrador autorizado.'],
      ['Tus opciones', 'Puedes pedir acceso, corrección o eliminación de la información que hayas compartido con MAB escribiendo a Contacto@mabrealestaterd.com. La atención de estas solicitudes se realizará conforme a la normativa aplicable y a las obligaciones que correspondan.'],
      ['Enlaces externos y cambios', 'Los enlaces a servicios externos se rigen por las políticas de sus respectivos proveedores. Si actualizamos esta política, publicaremos aquí la versión vigente.'],
    ],
  },
  terms: {
    label: 'Términos y condiciones',
    title: 'Una relación',
    emphasis: 'con claridad',
    description: 'Estas condiciones explican cómo usar el sitio y qué esperar al consultar nuestros servicios.',
    sections: [
      ['Uso del sitio', 'Puedes navegar por la información y utilizar los medios de contacto para hacer consultas legítimas sobre propiedades y servicios de MAB REAL ESTATE RD. No debes interferir con el funcionamiento del sitio, intentar acceder a sus sistemas privados ni enviar información engañosa o dañina.'],
      ['Información inmobiliaria', 'Los datos de cada inmueble publicado se ofrecen para orientar la consulta. La disponibilidad, el precio, las características y las condiciones pueden cambiar y deben confirmarse directamente con MAB antes de tomar una decisión o realizar un pago.'],
      ['Servicios y acuerdos', 'Una consulta enviada desde el sitio no constituye una reserva, oferta aceptada ni contrato. El alcance, las condiciones y los honorarios de cualquier servicio se acuerdan directamente entre las partes antes de iniciar el trabajo.'],
      ['Comunicaciones', 'Al enviar un formulario, autorizas que MAB use los datos proporcionados para responder y dar seguimiento a tu consulta. Los enlaces a WhatsApp y otros servicios externos están sujetos a sus propios términos.'],
      ['Contenido y enlaces', 'La marca y los contenidos propios de MAB están protegidos por los derechos que correspondan. No los reproduzcas para fines comerciales sin autorización. Los enlaces a otros sitios se ofrecen por conveniencia; MAB no controla sus contenidos ni políticas.'],
      ['Cambios y contacto', 'Podemos actualizar el contenido o estas condiciones para reflejar cambios en el sitio o en nuestros servicios. Para preguntas, escríbenos a Contacto@mabrealestaterd.com.'],
    ],
  },
  cookies: {
    label: 'Política de cookies',
    title: 'Preferencias',
    emphasis: 'bajo tu control',
    description: 'Te explicamos qué almacenamiento utiliza este sitio y cómo recordar tu elección.',
    sections: [
      ['Qué son las cookies', 'Las cookies son pequeños archivos que un sitio puede guardar en tu navegador. Google Tag Manager y Google Analytics solo se cargan si aceptas la analítica; si la rechazas, el contenedor no se carga ni se envían eventos de analítica.'],
      ['Almacenamiento necesario', 'Guardamos tu elección en el almacenamiento local de tu navegador para recordar tu preferencia y no volver a mostrar el aviso en cada visita. Esa preferencia no se utiliza para identificarte ni para crear un perfil. Puedes cambiarla desde “Preferencias de cookies” o borrarla desde la configuración de tu navegador.'],
      ['Analítica', 'Si aceptas, Google Tag Manager carga Google Analytics para medir el uso del sitio, incluidas las páginas visitadas y la navegación entre secciones. La configuración mantiene desactivado el almacenamiento publicitario. Google puede tratar datos técnicos y de uso conforme a sus políticas.'],
      ['Recursos y servicios externos', 'Algunas imágenes del sitio se cargan desde Unsplash. Si las visitas, el proveedor puede recibir datos técnicos habituales de la conexión, como la dirección IP y el tipo de navegador, y aplicar sus propias políticas. Si eliges abrir WhatsApp o Instagram, esos servicios procesan tu visita según sus condiciones.'],
      ['Cómo cambiar tu decisión', 'Puedes volver a abrir el aviso desde el enlace “Preferencias de cookies” al pie de página, o borrar los datos del sitio en tu navegador. Bloquear todo almacenamiento puede hacer que el aviso vuelva a aparecer.'],
      ['Actualizaciones', 'Si cambiamos las herramientas de análisis, publicidad u otras tecnologías que requieran elección, actualizaremos esta política y los controles de consentimiento antes de activarlas.'],
    ],
  },
};

export function LegalPage({ kind }: { kind: keyof typeof legalContent }) {
  const { siteContent } = useCatalog();
  const content = legalContent[kind];
  const sections = content.sections.map(([heading, body]) => [
    heading,
    body.replaceAll('Contacto@mabrealestaterd.com', siteContent.company.email),
  ]);
  return (
    <>
      <PageIntro label={content.label} title={content.title} emphasis={content.emphasis} description={content.description} />
      <section className="section legal-section">
        <div className="container legal-copy">
          <h2>{content.label}</h2>
          {sections.map(([heading, body]) => <section className="policy-section" key={heading}><h3>{heading}</h3><p>{body}</p></section>)}
          <p className="policy-contact">¿Tienes alguna duda? Escríbenos a <a href={`mailto:${siteContent.company.email}`}>{siteContent.company.email}</a>.</p>
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  return <section className="section"><div className="container not-found"><span className="eyebrow">404 · Página no encontrada</span><h1>Este espacio<br /><em>aún no existe</em></h1><p>El enlace puede haber cambiado o la página ya no está disponible.</p><Link className="button button-primary" to="/">Volver al inicio <ArrowRight size={16} /></Link></div></section>;
}
