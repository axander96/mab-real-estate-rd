import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SearchFilters } from '../types';

const emptyFilters: SearchFilters = {
  operation: '',
  type: '',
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
}

export function PropertySearch({ compact = false, initial, onSearch }: PropertySearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({ ...emptyFilters, ...initial });
  const navigate = useNavigate();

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

  return (
    <form className={`property-search ${compact ? 'search-compact' : ''}`} onSubmit={submit}>
      {!compact && (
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
            <option>Apartamento</option>
            <option>Casa</option>
            <option>Villa</option>
            <option>Terreno</option>
            <option>Local comercial</option>
            <option>Proyectos en planos</option>
          </select>
        </label>
        <label>
          <span>Ubicación</span>
          <input
            onChange={(event) => update('location', event.target.value)}
            placeholder="Ciudad o sector"
            value={filters.location}
          />
        </label>
        <button className="button button-primary search-submit" type="submit">
          <Search size={17} /> Buscar
        </button>
      </div>
      {compact && (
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
      )}
    </form>
  );
}
