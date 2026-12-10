import type { SiteContent } from './types';

export const defaultSiteContent: SiteContent = {
  hero: {
    kicker: 'Bienes raíces con visión y confianza',
    title: 'Encuentra el lugar ideal para',
    emphasis: 'vivir, invertir y crecer',
    description: 'Descubre oportunidades inmobiliarias en República Dominicana y recibe asesoría cercana en cada etapa de tu inversión.',
  },
  company: {
    email: 'Contacto@mabrealestaterd.com',
    whatsapp: '18494050440',
    instagram: 'https://www.instagram.com/mabrealestate.rd/',
    instagramLabel: '@mabrealestate.rd',
    facebook: '',
    tiktok: '',
    linkedin: '',
    hours: 'Atención 24/7',
    address: 'Gurabo, Santiago, Rep. Dom.',
  },
  about: {
    heading: 'Una mirada distinta a cada espacio',
    intro: 'MAB REAL ESTATE RD combina experiencia inmobiliaria, sensibilidad por el diseño y acompañamiento continuo.',
    story: 'Lo que nos distingue es cómo seguimos presentes después de la firma. Además de acompañarte en la compra, venta o alquiler, administramos, mantenemos y renovamos tu propiedad. Así, estés en República Dominicana o vivas en el exterior, cuentas con un equipo local que cuida tu inversión.',
    mission: 'Brindar soluciones inmobiliarias integrales con profesionalismo, ética y compromiso, creando relaciones de confianza y contribuyendo al crecimiento patrimonial de nuestros clientes.',
    vision: 'Ser una empresa inmobiliaria referente en la República Dominicana, reconocida por la excelencia de nuestro servicio, la innovación y la confianza que inspiramos en cada cliente.',
    values: [
      { title: 'Integridad', detail: 'Actuamos con honestidad y ética en cada gestión.' },
      { title: 'Transparencia', detail: 'Comunicamos con claridad las condiciones, los costos y los avances.' },
      { title: 'Compromiso', detail: 'Damos seguimiento y cumplimos lo que acordamos.' },
      { title: 'Excelencia', detail: 'Cuidamos los detalles, desde la presentación hasta la entrega.' },
      { title: 'Innovación', detail: 'Integramos herramientas y soluciones de diseño para facilitar la gestión.' },
      { title: 'Responsabilidad', detail: 'Cuidamos los inmuebles que nos confían y rendimos cuentas.' },
      { title: 'Cercanía', detail: 'Escuchamos y mantenemos comunicación directa, incluso a distancia.' },
    ],
  },
  services: {
    intro: 'Asesoría, administración y cuidado de propiedades con un equipo local que te acompaña más allá de la firma.',
    groups: [
      {
        category: 'Servicios inmobiliarios',
        intro: 'Acompañamiento claro y cercano en cada etapa de tu operación.',
        items: [
          { title: 'Compra y venta', detail: 'Asesoría para explorar oportunidades y avanzar con claridad en la compra o venta de una propiedad.' },
          { title: 'Alquiler residencial', detail: 'Apoyo para encontrar una opción de alquiler que se ajuste a tus necesidades.' },
          { title: 'Alquiler vacacional', detail: 'Orientación para estadías vacacionales y gestión de propiedades de temporada.' },
          { title: 'Promoción de proyectos', detail: 'Presentación comercial de proyectos inmobiliarios con información autorizada.' },
        ],
      },
      {
        category: 'Asesoría y administración',
        intro: 'Soluciones para cuidar, planificar y hacer crecer tu inversión.',
        items: [
          { title: 'Administración de propiedades', detail: 'Seguimiento local y coordinación de servicios para propiedades confiadas a MAB.' },
          { title: 'Inversiones inmobiliarias', detail: 'Orientación personalizada para evaluar alternativas de inversión inmobiliaria.' },
          { title: 'Tasación y asesoría', detail: 'Acompañamiento para comprender el valor y las posibilidades de un inmueble.' },
          { title: 'Asesoría legal inmobiliaria', detail: 'Orientación para identificar los pasos y profesionales que requiere cada proceso.' },
        ],
      },
      {
        category: 'Diseño, mantenimiento y renovación',
        intro: 'Cuidado integral del inmueble antes, durante y después de una operación.',
        items: [
          { title: 'Diseño de interiores', detail: 'Ideas de diseño que ayudan a aprovechar mejor el potencial de cada espacio.' },
          { title: 'Mantenimiento y reparaciones', detail: 'Coordinación de trabajos de pintura, plomería, electricidad y reparación de filtraciones.' },
          { title: 'Ebanistería y mejoramiento', detail: 'Mejoras y trabajos de ebanistería para renovar y mantener propiedades.' },
          { title: 'Aires acondicionados inteligentes', detail: 'Información sobre soluciones de climatización para inmuebles.' },
        ],
      },
    ],
  },
  categories: [
    { label: 'Apartamentos', type: 'Apartamento', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Casas', type: 'Casa', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85' },
    { label: 'Villas', type: 'Villa', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Terrenos', type: 'Terreno', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Locales comerciales', type: 'Local comercial', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Proyectos en planos', type: 'Proyectos en planos', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85' },
  ],
};
