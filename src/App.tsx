import { Navigate, Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { AboutPage, AdvisorsPage, ContactPage, LegalPage, NotFoundPage, ServicesPage } from './pages/InfoPages';
import { AdminPage, RequireAdmin } from './pages/AdminPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminAdvisorsPage } from './pages/admin/AdminAdvisorsPage';
import { AdminBankLinksPage } from './pages/admin/AdminBankLinksPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminLeadsPage } from './pages/admin/AdminLeadsPage';
import { AdminPropertiesPage } from './pages/admin/AdminPropertiesPage';
import { AdminAdvisorProfilePage } from './pages/admin/AdminAdvisorProfilePage';
import { AdvisorPage } from './pages/AdvisorPage';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyPage } from './pages/PropertyPage';

export default function App() {
  return (
    <Routes>
      <Route path="admin/login" element={<Navigate replace to="/admin" />} />
      <Route path="admin" element={<AdminPage />}>
        <Route index element={<AdminDashboard />} />
        <Route path="properties" element={<AdminPropertiesPage />} />
        <Route path="profile" element={<AdminAdvisorProfilePage />} />
        <Route path="contacts" element={<AdminLeadsPage />} />
        <Route element={<RequireAdmin />}>
          <Route path="advisors" element={<AdminAdvisorsPage />} />
          <Route path="bank-links" element={<AdminBankLinksPage />} />
          <Route path="content" element={<AdminContentPage />} />
        </Route>
      </Route>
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
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
