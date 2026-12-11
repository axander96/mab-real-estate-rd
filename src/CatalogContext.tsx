import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { advisors as previewAdvisors, properties as previewProperties } from './data';
import { defaultSiteContent } from './siteContent';
import type { Advisor, MortgageBankLinks, Property, SiteContent } from './types';

interface CatalogValue {
  advisors: Advisor[];
  bankLinks: MortgageBankLinks;
  properties: Property[];
  siteContent: SiteContent;
  loading: boolean;
  error: string | null;
}

const CatalogContext = createContext<CatalogValue>({
  advisors: previewAdvisors,
  bankLinks: {},
  properties: previewProperties,
  siteContent: defaultSiteContent,
  loading: false,
  error: null,
});

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(previewProperties);
  const [advisors, setAdvisors] = useState<Advisor[]>(previewAdvisors);
  const [bankLinks, setBankLinks] = useState<MortgageBankLinks>({});
  const [siteContent, setSiteContent] = useState<SiteContent>(defaultSiteContent);
  const [loading, setLoading] = useState(!import.meta.env.DEV);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (import.meta.env.DEV) return;

    const controller = new AbortController();
    const readJson = async <T,>(url: string) => {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error ?? `No se pudo cargar ${url}.`);
      }
      return response.json() as Promise<T>;
    };
    Promise.all([
      readJson<Property[]>('/api/properties'),
      readJson<Advisor[]>('/api/advisors'),
      readJson<SiteContent>('/api/content'),
      readJson<MortgageBankLinks>('/api/bank-links'),
    ])
      .then(([propertyItems, advisorItems, content, bankLinkItems]) => {
        setProperties(propertyItems);
        setAdvisors(advisorItems);
        setBankLinks(bankLinkItems);
        setSiteContent(content);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error ? cause.message : 'No se pudo cargar el contenido del sitio.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <CatalogContext.Provider value={{ advisors, bankLinks, properties, siteContent, loading, error }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  return useContext(CatalogContext);
}
