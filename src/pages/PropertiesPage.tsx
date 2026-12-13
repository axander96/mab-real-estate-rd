import { ArrowDownUp, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { PropertySearch } from '../components/PropertySearch';
import { useCatalog } from '../CatalogContext';
import type { Property, SearchFilters } from '../types';

function matches(property: Property, filters: SearchFilters) {
  const operationMatch = !filters.operation || property.operation === filters.operation;
  const typeMatch = !filters.type || property.type.toLowerCase() === filters.type.toLowerCase();
  const provinceMatch = !filters.province || property.province.toLowerCase() === filters.province.toLowerCase();
  const locationNeedle = filters.location.trim().toLowerCase();
  const keywordNeedle = filters.keyword.trim().toLowerCase();
  const locationMatch = !locationNeedle || property.location.toLowerCase().includes(locationNeedle);
  const keywordMatch = !keywordNeedle || `${property.title} ${property.reference} ${property.location} ${property.province}`.toLowerCase().includes(keywordNeedle);
  const currencyMatch = !filters.currency || property.currency === filters.currency;
  const minMatch = !filters.min || (Boolean(filters.currency) && property.price >= Number(filters.min));
  const maxMatch = !filters.max || (Boolean(filters.currency) && property.price <= Number(filters.max));
  return operationMatch && typeMatch && provinceMatch && locationMatch && keywordMatch && currencyMatch && minMatch && maxMatch;
}

export function PropertiesPage() {
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState('newest');
  const { advisors, properties, siteContent, error: catalogError, loading } = useCatalog();
  const advisorSlug = params.get('advisor') ?? '';
  const advisor = advisors.find((item) => item.slug === advisorSlug);
  const filters = useMemo<SearchFilters>(() => ({
    operation: params.get('operation') === 'Vacacional' ? 'Alquiler' : params.get('operation') ?? '',
    type: params.get('type') ?? '',
    province: params.get('province') ?? '',
    location: params.get('location') ?? '',
    currency: params.get('currency') ?? '',
    min: params.get('min') ?? '',
    max: params.get('max') ?? '',
    keyword: params.get('keyword') ?? '',
  }), [params]);

  const results = useMemo(() => {
    const filtered = properties.filter((property) => (
      matches(property, filters)
      && (!advisorSlug || (advisor?.recentPropertySlugs.includes(property.slug) ?? false))
    ));
    return [...filtered].sort((a, b) => {
      if (sort === 'newest') return 0;
      if (a.currency !== b.currency) return a.currency.localeCompare(b.currency);
      return sort === 'price-low' ? a.price - b.price : b.price - a.price;
    });
  }, [advisor, advisorSlug, filters, sort]);
  const missingPriceCurrency = Boolean(filters.min || filters.max) && !filters.currency;

  const search = (nextFilters: SearchFilters) => {
    const next = new URLSearchParams();
    Object.entries(nextFilters).forEach(([key, value]) => value && next.set(key, value));
    if (advisorSlug) next.set('advisor', advisorSlug);
    setParams(next);
  };

  return (
    <>
      <section className="page-banner">
        <div className="container page-banner-content">
          <div className="breadcrumbs"><a href="/">Inicio</a><span>/</span><strong>Propiedades</strong></div>
          <span className="eyebrow eyebrow-gold">Catálogo</span>
          <h1>Encuentra un espacio<br /><em>para tu siguiente capítulo</em></h1>
          <p>Explora opciones de compra y alquiler, incluidas estadías vacacionales, en República Dominicana.</p>
        </div>
      </section>
      <section className="section catalog-section">
        <div className="container">
          <PropertySearch compact initial={filters} onSearch={search} properties={properties} types={siteContent.categories.map((category) => category.type)} />
          {catalogError && <p className="catalog-error" role="alert">{catalogError}</p>}
          {advisor && <p className="advisor-filter-note">Propiedades publicadas por {advisor.name}</p>}
          {missingPriceCurrency && <p className="filter-feedback" role="status">Selecciona una moneda para aplicar un rango de precio; DOP y USD no se comparan entre sí.</p>}
          <div className="catalog-toolbar">
            <div><span className="results-count">{results.length}</span> propiedades encontradas</div>
            <label className="sort-control"><ArrowDownUp size={15} /><span>Ordenar:</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Relevancia</option>
                <option value="price-low">Precio: menor a mayor</option>
                <option value="price-high">Precio: mayor a menor</option>
              </select>
            </label>
          </div>
          {loading && !properties.length ? (
            <div className="empty-state"><h2>Cargando propiedades</h2><p>Estamos consultando las publicaciones disponibles.</p></div>
          ) : results.length ? (
            <div className="property-grid catalog-grid">
              {results.map((property) => <PropertyCard advisor={advisor} key={property.id} property={property} />)}
            </div>
          ) : (
            <div className="empty-state"><SearchX size={34} /><h2>{properties.length ? 'No encontramos coincidencias' : catalogError ? 'No se pudo cargar el catálogo' : 'Estamos actualizando el catálogo'}</h2><p>{properties.length ? 'Prueba con otros filtros o elimina algunos criterios de búsqueda.' : catalogError ? 'Inténtalo de nuevo más tarde o contáctanos directamente.' : 'Contáctanos directamente y te ayudaremos a consultar la disponibilidad actual.'}</p>{properties.length ? <button className="button button-outline" onClick={() => search({ operation: '', type: '', province: '', location: '', currency: '', min: '', max: '', keyword: '' })} type="button">Limpiar búsqueda</button> : <a className="button button-primary" href="https://wa.me/18494050440?text=Hola%2C%20quisiera%20consultar%20por%20propiedades%20disponibles." rel="noreferrer" target="_blank">Consultar por WhatsApp</a>}</div>
          )}
        </div>
      </section>
    </>
  );
}
