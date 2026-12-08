import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CustomersPage from './pages/CustomersPage';
import SalespersonsPage from './pages/SalespersonsPage';
import PreparedByPage from './pages/PreparedByPage';
import TaxSettingsPage from './pages/TaxSettingsPage';
import CompanySettingsPage from './pages/CompanySettingsPage';
import UsersPage from './pages/UsersPage';
import QuotationFormPage from './pages/QuotationFormPage';
import QuotationPreviewPage from './pages/QuotationPreviewPage';
import QuotationsListPage from './pages/QuotationsListPage';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-sm text-neutral-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="quotations" element={<QuotationsListPage />} />
            <Route path="quotations/new" element={<QuotationFormPage />} />
            <Route path="quotations/:id" element={<QuotationPreviewPage />} />
            <Route path="quotations/:id/edit" element={<QuotationFormPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route
              path="salespersons"
              element={
                <ProtectedRoute roles={['admin']}>
                  <SalespersonsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="prepared-by"
              element={
                <ProtectedRoute roles={['admin']}>
                  <PreparedByPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="tax-settings"
              element={
                <ProtectedRoute roles={['admin']}>
                  <TaxSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="company-settings"
              element={
                <ProtectedRoute roles={['admin']}>
                  <CompanySettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute roles={['admin']}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
