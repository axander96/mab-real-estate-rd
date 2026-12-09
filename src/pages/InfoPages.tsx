import { useState, type FormEvent } from 'react';
import {
  ArrowRight, ArrowUpRight, Clock3, Compass, Instagram, Mail, Paintbrush,
  PhoneCall, ShieldCheck, Sparkles, Target, Users, Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdvisorCard } from '../components/AdvisorCard';
import { company, photoSet, services, whatsappUrl } from '../data';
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
  return (
    <>
      <PageIntro label="Servicios" title="Soluciones para cada" emphasis="etapa de tu inversión" description="Asesoría, administración y cuidado de propiedades con un equipo local que te acompaña más allá de la firma." />
      <section className="section services-page">
        <div className="container">
          {services.map((group, index) => {
            const Icon = icons[index];
            return (
              <section className="service-group" key={group.category}>
                <div className="service-group-heading">
                  <span className="service-group-icon"><Icon size={21} /></span>
                  <div><h2>{group.category}</h2><p>{group.intro}</p></div>
                </div>
                <div className="service-items">
                  {group.items.map(([title, detail]) => (
                    <a
                      aria-label={`Consultar sobre ${title}`}
                      className="service-item"
                      href={whatsappUrl(`Hola, MAB REAL ESTATE RD. Quisiera recibir información sobre ${title}.`)}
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

const values = [
  ['Integridad', 'Actuamos con honestidad y ética en cada gestión.'],
  ['Transparencia', 'Comunicamos con claridad las condiciones, los costos y los avances.'],
  ['Compromiso', 'Damos seguimiento y cumplimos lo que acordamos.'],
  ['Excelencia', 'Cuidamos los detalles, desde la presentación hasta la entrega.'],
  ['Innovación', 'Integramos herramientas y soluciones de diseño para facilitar la gestión.'],
  ['Responsabilidad', 'Cuidamos los inmuebles que nos confían y rendimos cuentas.'],
  ['Cercanía', 'Escuchamos y mantenemos comunicación directa, incluso a distancia.'],
];

export function AboutPage() {
  return (
    <>
      <PageIntro label="Nosotros" title="Una mirada distinta" emphasis="a cada espacio" description="MAB REAL ESTATE RD combina experiencia inmobiliaria, sensibilidad por el diseño y acompañamiento continuo." />
      <section className="section story-section">
        <div className="container story-grid">
          <div className="story-image"><img alt="Interior residencial de inspiración para diseño y arquitectura" loading="lazy" src={photoSet.interior} /><span>Espacios con potencial</span></div>
          <div className="story-copy">
            <span className="eyebrow">Nuestra historia</span>
            <h2>Un espacio puede ser<br /><em>el comienzo de algo</em></h2>
            <p>Mi interés por la arquitectura y mi formación en decoración de interiores me enseñaron a ver el potencial de cada espacio. Hace ocho años llevé esa mirada al mundo inmobiliario, y de esa experiencia nació MAB Real Estate &amp; More.</p>
            <p>Lo que nos distingue es cómo seguimos presentes después de la firma. Además de acompañarte en la compra, venta o alquiler, administramos, mantenemos y renovamos tu propiedad. Así, estés en República Dominicana o vivas en el exterior, cuentas con un equipo local que cuida tu inversión.</p>
            <div className="signature"><span className="signature-line" /><div><strong>America Burgos</strong><span>Advisor · MAB REAL ESTATE RD</span></div></div>
          </div>
        </div>
      </section>
      <section className="mission-section"><div className="container mission-grid"><article><Target /><span className="eyebrow eyebrow-gold">Nuestra misión</span><h2>Servicio con propósito</h2><p>Brindar soluciones inmobiliarias integrales con profesionalismo, ética y compromiso, creando relaciones de confianza y contribuyendo al crecimiento patrimonial de nuestros clientes.</p></article><article><Compass /><span className="eyebrow eyebrow-gold">Nuestra visión</span><h2>Confianza que inspira</h2><p>Ser una empresa inmobiliaria referente en la República Dominicana, reconocida por la excelencia de nuestro servicio, la innovación y la confianza que inspiramos en cada cliente.</p></article></div></section>
      <section className="section values-section"><div className="container"><div className="section-heading"><div><span className="eyebrow">Lo que nos guía</span><h2>Nuestros valores,<br /><em>en cada detalle</em></h2></div></div><div className="values-grid">{values.map(([title, detail]) => <article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div></div></section>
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
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Consulta desde la página web: ${data.get('reason')}`;
    const body = [
      'Hola, MAB REAL ESTATE RD.',
      `Nombre: ${data.get('name')}.`,
      `Correo: ${data.get('email')}.`,
      `Teléfono: ${data.get('phone')}.`,
      `Motivo: ${data.get('reason')}.`,
      `Mensaje: ${data.get('message')}`,
    ].join('\n');
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setFeedback('Confirma el envío desde tu aplicación de correo.');
  };

  return (
    <form className="contact-form" onSubmit={submit}>
      <div><span className="eyebrow">Cuéntanos qué necesitas</span><h2>Estamos para <em>escucharte</em></h2><p>Completa estos datos y te contactaremos.</p></div>
      <div className="form-row"><label>Nombre completo<input autoComplete="name" name="name" required /></label><label>Correo electrónico<input autoComplete="email" name="email" required type="email" /></label></div>
      <div className="form-row"><label>Teléfono<input autoComplete="tel" name="phone" required type="tel" /></label><label>Motivo de contacto<select name="reason" required defaultValue=""><option disabled value="">Selecciona un motivo</option><option>Comprar una propiedad</option><option>Vender una propiedad</option><option>Alquilar una propiedad</option><option>Administración de propiedades</option><option>Inversiones inmobiliarias</option><option>Diseño y mantenimiento</option><option>Solicitar asesoría</option><option>Otros</option></select></label></div>
      <label>Mensaje<textarea name="message" placeholder="¿Cómo podemos ayudarte?" required rows={4} /></label>
      <label className="consent"><input required type="checkbox" /><span>Autorizo a MAB REAL ESTATE RD a contactarme para responder a esta solicitud.</span></label>
      <button className="button button-primary" type="submit">Enviar mensaje</button>
      <small className="form-privacy">Tus datos se utilizarán únicamente para responder a tu consulta. El envío requiere tu confirmación en el correo.</small>
      {feedback && <p className="form-feedback" role="status">{feedback}</p>}
    </form>
  );
}

export function ContactPage() {
  return (
    <>
      <PageIntro label="Contacto" title="Contáctanos" emphasis="" description="Cuéntanos qué necesitas. Nuestro equipo está disponible para orientarte en tus planes inmobiliarios." />
      <section className="section contact-page"><div className="container contact-layout">
        <div className="contact-details">
          <h2>Una conversación<br /><em>puede ser el inicio</em></h2>
          <p>Llámanos, escríbenos o déjanos tu consulta. Nuestro equipo te responderá pronto.</p>
          <a className="contact-detail" href={`tel:+${company.whatsapp}`}><span><PhoneCall /></span><div><small>Llámanos</small><strong>+1 (849) 405-0440</strong></div></a>
          <a className="contact-detail" href={`mailto:${company.email}`}><span><Mail /></span><div><small>Correo electrónico</small><strong>{company.email}</strong></div></a>
          <div className="contact-social">
            <span><Users /></span>
            <div>
              <small>Síguenos</small>
              <div className="contact-social-links">
                <a aria-label={`Instagram ${company.instagramLabel}`} href={company.instagram} rel="noreferrer" target="_blank"><Instagram size={19} /></a>
              </div>
            </div>
          </div>
          <div className="contact-detail contact-static"><span><Clock3 /></span><div><small>Horario de atención</small><strong>24/7</strong></div></div>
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
      ['Mensajes y formularios', 'Al enviar el formulario de contacto, se abrirá tu aplicación de correo con la consulta dirigida a Contacto@mabrealestaterd.com. El mensaje solo se enviará si confirmas el envío desde esa aplicación. Este sitio no guarda las consultas en una base de datos.'],
      ['Con quién se comparte', 'No vendemos tus datos. Si decides continuar por WhatsApp, Instagram o correo, el proveedor de ese servicio procesa la información bajo sus propios términos y políticas. El alojamiento y los proveedores técnicos pueden tratar datos básicos de conexión para servir y proteger el sitio.'],
      ['Conservación y seguridad', 'MAB conserva las comunicaciones solo durante el tiempo necesario para responder y atender la relación que hayas solicitado, o por el periodo que exija una obligación aplicable. Los proveedores de mensajería y correo pueden conservar copias según sus propios ajustes y políticas.'],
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
      ['Comunicaciones', 'El formulario de contacto prepara un correo dirigido a Contacto@mabrealestaterd.com con los datos que hayas completado. El mensaje no se envía hasta que confirmes la acción en tu aplicación de correo. Los enlaces a WhatsApp y otros servicios externos están sujetos a sus propios términos.'],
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
      ['Qué son las cookies', 'Las cookies son pequeños archivos que un sitio puede guardar en tu navegador. Este sitio no utiliza actualmente cookies de analítica ni publicidad.'],
      ['Almacenamiento necesario', 'Cuando aceptas el aviso, guardamos una preferencia en el almacenamiento local de tu navegador para no volver a mostrarlo en cada visita. Esa preferencia no se utiliza para identificarte ni para crear un perfil. Puedes borrarla desde la configuración de tu navegador.'],
      ['Recursos y servicios externos', 'Algunas imágenes del sitio se cargan desde Unsplash. Si las visitas, el proveedor puede recibir datos técnicos habituales de la conexión, como la dirección IP y el tipo de navegador, y aplicar sus propias políticas. Si eliges abrir WhatsApp o Instagram, esos servicios procesan tu visita según sus condiciones.'],
      ['Cómo cambiar tu decisión', 'Puedes volver a abrir el aviso desde el enlace “Preferencias de cookies” al pie de página, o borrar los datos del sitio en tu navegador. Bloquear todo almacenamiento puede hacer que el aviso vuelva a aparecer.'],
      ['Actualizaciones', 'Si incorporamos herramientas de análisis, publicidad u otras tecnologías que requieran elección, actualizaremos esta política y los controles de consentimiento antes de activarlas.'],
    ],
  },
};

export function LegalPage({ kind }: { kind: keyof typeof legalContent }) {
  const content = legalContent[kind];
  return (
    <>
      <PageIntro label={content.label} title={content.title} emphasis={content.emphasis} description={content.description} />
      <section className="section legal-section">
        <div className="container legal-copy">
          <h2>{content.label}</h2>
          {content.sections.map(([heading, body]) => <section className="policy-section" key={heading}><h3>{heading}</h3><p>{body}</p></section>)}
          <p className="policy-contact">¿Tienes alguna duda? Escríbenos a <a href="mailto:Contacto@mabrealestaterd.com">Contacto@mabrealestaterd.com</a>.</p>
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  return <section className="section"><div className="container not-found"><span className="eyebrow">404 · Página no encontrada</span><h1>Este espacio<br /><em>aún no existe</em></h1><p>El enlace puede haber cambiado o la página ya no está disponible.</p><Link className="button button-primary" to="/">Volver al inicio <ArrowRight size={16} /></Link></div></section>;
}
