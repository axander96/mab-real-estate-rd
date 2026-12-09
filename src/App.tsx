import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { AboutPage, AdvisorsPage, ContactPage, LegalPage, NotFoundPage, ServicesPage } from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';
import { AdvisorPage } from './pages/AdvisorPage';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyPage } from './pages/PropertyPage';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="propiedades" element={<PropertiesPage />} />
        <Route path="propiedades/:slug" element={<PropertyPage />} />
        <Route path="servicios" element={<ServicesPage />} />
        <Route path="nosotros" element={<AboutPage />} />
        <Route path="asesores" element={<AdvisorsPage />} />
        <Route path="asesores/:slug" element={<AdvisorPage />} />
        <Route path="contacto" element={<ContactPage />} />
        <Route path="privacidad" element={<LegalPage kind="privacy" />} />
        <Route path="terminos" element={<LegalPage kind="terms" />} />
        <Route path="cookies" element={<LegalPage kind="cookies" />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="admin/login" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
