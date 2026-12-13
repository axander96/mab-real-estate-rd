import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertyTypes, type Property, type SearchFilters } from '../types';
import { dominicanProvinces } from '../locations';
import { AnchoredDropdown, type AnchoredDropdownOption } from './AnchoredDropdown';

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
  const provinceOptions = useMemo<AnchoredDropdownOption[]>(() => [
    { value: '', label: 'Todas las provincias' },
    ...(filters.province && !dominicanProvinces.some((province) => province === filters.province)
      ? [{ value: filters.province, label: `Provincia actual · ${filters.province}` }]
      : []),
    ...dominicanProvinces.map((province) => ({ value: province, label: province })),
  ], [filters.province]);
  const locationDropdownOptions = useMemo<AnchoredDropdownOption[]>(() => [
    { value: '', label: filters.province ? 'Todos los sectores' : 'Selecciona primero una provincia' },
    ...locations.map((location) => ({ value: location, label: location })),
  ], [filters.province, locations]);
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
        <div className="search-operation-field">
          <span>Operación</span>
          <div aria-label="Filtrar por operación" className="operation-toggle" role="group">
            <button
              aria-pressed={filters.operation === 'Venta'}
              onClick={() => update('operation', filters.operation === 'Venta' ? '' : 'Venta')}
              type="button"
            >
              Comprar
            </button>
            <button
              aria-pressed={filters.operation === 'Alquiler'}
              onClick={() => update('operation', filters.operation === 'Alquiler' ? '' : 'Alquiler')}
              type="button"
            >
              Alquilar
            </button>
          </div>
        </div>
        <label>
          <span>Tipo de inmueble</span>
          <select value={filters.type} onChange={(event) => update('type', event.target.value)}>
            <option value="">Todos los tipos</option>
            {types.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label>
          <span>Provincia</span>
          <AnchoredDropdown
            ariaLabel="Provincia"
            onChange={(province) => {
              update('province', province);
              update('location', '');
            }}
            options={provinceOptions}
            placeholder="Todas las provincias"
            value={filters.province}
          />
        </label>
        <label>
          <span>Sector / municipio</span>
          <AnchoredDropdown
            ariaLabel="Sector / municipio"
            disabled={!filters.province}
            onChange={(location) => update('location', location)}
            options={locationDropdownOptions}
            placeholder={filters.province ? 'Todos los sectores' : 'Selecciona primero una provincia'}
            value={filters.location}
          />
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
