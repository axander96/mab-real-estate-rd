import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { advisors as previewAdvisors, properties as previewProperties } from './data';
import type { Advisor, Property } from './types';

interface CatalogValue {
  advisors: Advisor[];
  properties: Property[];
  loading: boolean;
  error: string | null;
}

const CatalogContext = createContext<CatalogValue>({
  advisors: previewAdvisors,
  properties: previewProperties,
  loading: false,
  error: null,
});

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(previewProperties);
  const [loading, setLoading] = useState(!import.meta.env.DEV);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (import.meta.env.DEV) return;

    const controller = new AbortController();
    fetch('/api/properties', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          const result = await response.json() as { error?: string };
          throw new Error(result.error ?? 'No se pudo cargar el catálogo.');
        }
        return response.json() as Promise<Property[]>;
      })
      .then((items) => {
        setProperties(items);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'No se pudo cargar el catálogo.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <CatalogContext.Provider value={{ advisors: previewAdvisors, properties, loading, error }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}
