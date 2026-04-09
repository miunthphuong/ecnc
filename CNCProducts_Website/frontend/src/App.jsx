import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import HomePage from './pages/HomePage';
import CompanyPage from './pages/CompanyPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import WorkPage from './pages/WorkPage';
import PortfolioDetailPage from './pages/PortfolioDetailPage';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import ContactPage from './pages/ContactPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminResourcePage from './pages/admin/AdminResourcePage';
import AdminResourceCreatePage from './pages/admin/AdminResourceCreatePage';
import AdminContactSubmissionsPage from './pages/admin/AdminContactSubmissionsPage';
import AdminSystemSettingsPage from './pages/admin/AdminSystemSettingsPage';
import AdminProtectedRoute from './components/AdminProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="company/:slug" element={<CompanyPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:slug" element={<ServiceDetailPage />} />
        <Route path="work/:slug" element={<WorkPage />} />
        <Route path="work/portfolio/:portfolioSlug" element={<PortfolioDetailPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<BlogDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="contact-submissions" element={<AdminContactSubmissionsPage />} />
        <Route path="system-settings" element={<AdminSystemSettingsPage />} />
        <Route path=":resource/new" element={<AdminResourceCreatePage />} />
        <Route path=":resource" element={<AdminResourcePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
