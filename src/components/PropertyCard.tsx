import { BedDouble, MapPin, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice, formatPropertyLocation } from '../data';
import type { Advisor, Property } from '../types';

export function PropertyCard({ property, advisor }: { property: Property; advisor?: Advisor }) {
  const propertyPath = `/propiedades/${property.slug}${advisor ? `?advisor=${encodeURIComponent(advisor.slug)}` : ''}`;

  return (
    <article className="property-card">
      <Link className="property-image-link" to={propertyPath}>
        <img
          alt={`Imagen ilustrativa de ${property.type.toLowerCase()} para la ficha ${property.reference}`}
          className="property-image"
          loading="lazy"
          src={property.image}
        />
        {property.sold && <span className="property-sold-badge">Vendida</span>}
        <span className="property-operation">{property.operation === 'Vacacional' ? 'Alquiler vacacional' : property.operation}</span>
      </Link>
      <div className="property-card-body">
        <div className="property-card-heading">
          <span className="eyebrow">{property.type}</span>
          <span className="property-price">{formatPrice(property)}</span>
        </div>
        <h3><Link to={propertyPath}>{property.title}</Link></h3>
        <p className="property-location"><MapPin size={15} /> {formatPropertyLocation(property)}</p>
        <div className="property-card-meta">
          {property.bedrooms !== undefined && <span><BedDouble size={16} /> {property.bedrooms} hab.</span>}
          <span><Maximize2 size={15} /> {property.area} m²</span>
          <Link className="button button-small button-outline property-view-link" to={propertyPath}>
            Ver propiedad
          </Link>
        </div>
      </div>
    </article>
  );
}
