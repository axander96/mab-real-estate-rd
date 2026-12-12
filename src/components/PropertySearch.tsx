import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertyTypes, type Property, type SearchFilters } from '../types';
import { dominicanProvinces } from '../locations';

const emptyFilters: SearchFilters = {
  operation: '',
  type: '',
  province: '',
  location: '',
  currency: '',
  min: '',
  max: '',
  keyword: '',
};

interface PropertySearchProps {
  compact?: boolean;
  initial?: Partial<SearchFilters>;
  onSearch?: (filters: SearchFilters) => void;
  properties: readonly Property[];
  types?: readonly string[];
}

export function PropertySearch({ compact = false, initial, onSearch, properties, types: configuredTypes = [] }: PropertySearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({ ...emptyFilters, ...initial });
  const navigate = useNavigate();
  const locations = useMemo(() => {
    const options = new Set(properties
      .filter((property) => !filters.province || property.province.toLocaleLowerCase() === filters.province.toLocaleLowerCase())
      .map((property) => property.location.trim())
      .filter(Boolean));
    if (filters.location) options.add(filters.location);
    return [...options].sort((a, b) => a.localeCompare(b, 'es'));
  }, [filters.location, filters.province, properties]);
  const types = useMemo(() => {
    const options = new Set<string>(propertyTypes);
    configuredTypes.forEach((type) => {
      if (type.trim()) options.add(type.trim());
    });
    properties.forEach((property) => {
      if (property.type.trim()) options.add(property.type.trim());
    });
    if (filters.type.trim()) options.add(filters.type.trim());
    return [...options].sort((a, b) => a.localeCompare(b, 'es'));
  }, [configuredTypes, filters.type, properties]);

  useEffect(() => {
    setFilters({ ...emptyFilters, ...initial });
  }, [initial]);

  const update = (key: keyof SearchFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (onSearch) {
      onSearch(filters);
      return;
    }
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    navigate(`/propiedades${params.size ? `?${params.toString()}` : ''}`);
  };

  const clear = () => {
    setFilters(emptyFilters);
    onSearch?.(emptyFilters);
  };

  const searchButton = (
    <button className="button button-primary search-submit" type="submit">
      <Search size={17} /> Buscar
    </button>
  );

  return (
    <form className={`property-search ${compact ? 'search-compact' : ''}`} onSubmit={submit}>
      {compact ? (
        <div className="search-filter-heading"><SlidersHorizontal size={15} /><span>Filtros de búsqueda</span></div>
      ) : (
        <div className="search-title">
          <span className="search-icon"><SlidersHorizontal size={17} /></span>
          <div><strong>Encuentra tu próxima propiedad</strong><small>Cuéntanos qué estás buscando</small></div>
        </div>
      )}
      <div className="search-fields">
        <label>
          <span>Operación</span>
          <select value={filters.operation} onChange={(event) => update('operation', event.target.value)}>
            <option value="">Cualquier operación</option>
            <option value="Venta">Venta</option>
            <option value="Alquiler">Alquiler</option>
            <option value="Vacacional">Vacacional</option>
          </select>
        </label>
        <label>
          <span>Tipo de inmueble</span>
          <select value={filters.type} onChange={(event) => update('type', event.target.value)}>
            <option value="">Todos los tipos</option>
            {types.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label>
          <span>Provincia</span>
          <select onChange={(event) => {
            update('province', event.target.value);
            update('location', '');
          }} value={filters.province}>
            <option value="">Todas las provincias</option>
            {dominicanProvinces.map((province) => <option key={province} value={province}>{province}</option>)}
          </select>
        </label>
        <label>
          <span>Sector / municipio</span>
          <select disabled={!filters.province} onChange={(event) => update('location', event.target.value)} value={filters.location}>
            <option value="">{filters.province ? 'Todos los sectores' : 'Selecciona primero una provincia'}</option>
            {locations.map((location) => <option key={location} value={location}>{location}</option>)}
          </select>
        </label>
        {!compact && searchButton}
      </div>
      {compact && (
        <>
          <div className="search-advanced">
            <label>
              <span>Moneda</span>
              <select value={filters.currency} onChange={(event) => update('currency', event.target.value)}>
                <option value="">Cualquiera</option>
                <option value="DOP">Pesos dominicanos</option>
                <option value="USD">Dólares estadounidenses</option>
              </select>
            </label>
            <label><span>Precio desde</span><input inputMode="numeric" min="0" onChange={(event) => update('min', event.target.value)} placeholder="Sin mínimo" type="number" value={filters.min} /></label>
            <label><span>Precio hasta</span><input inputMode="numeric" min="0" onChange={(event) => update('max', event.target.value)} placeholder="Sin máximo" type="number" value={filters.max} /></label>
            <label><span>Palabra o referencia</span><input onChange={(event) => update('keyword', event.target.value)} placeholder="Ej. Piantini" value={filters.keyword} /></label>
            <button className="text-button clear-filters" onClick={clear} type="button">Limpiar filtros</button>
          </div>
          {searchButton}
        </>
      )}
    </form>
  );
}
