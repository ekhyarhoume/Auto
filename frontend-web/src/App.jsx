import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Admin
import AdminLayout    from './components/AdminLayout';
import DashboardPage  from './pages/admin/DashboardPage';
import ArticlesPage   from './pages/admin/ArticlesPage';
import VentesPage     from './pages/admin/VentesPage';
import AchatsPage     from './pages/admin/AchatsPage';
import ClientsPage    from './pages/admin/ClientsPage';
import FournisseursPage from './pages/admin/FournisseursPage';
import DevisAdminPage from './pages/admin/DevisAdminPage';
import CommandesPage  from './pages/admin/CommandesPage';

// Client
import ClientLayout   from './components/ClientLayout';
import CataloguePage  from './pages/client/CataloguePage';
import ArticleDetail  from './pages/client/ArticleDetail';
import PanierPage     from './pages/client/PanierPage';
import MesCommandesPage from './pages/client/MesCommandesPage';
import DevisClientPage  from './pages/client/DevisClientPage';
import ProfilPage       from './pages/client/ProfilPage';

function ProtectedAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/catalogue" replace />;
  return children;
}

function ProtectedClient({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/catalogue'} replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/catalogue" replace /> : <RegisterPage />} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedAdmin><AdminLayout /></ProtectedAdmin>}>
        <Route index        element={<DashboardPage />} />
        <Route path="articles"    element={<ArticlesPage />} />
        <Route path="ventes"      element={<VentesPage />} />
        <Route path="commandes"   element={<CommandesPage />} />
        <Route path="achats"      element={<AchatsPage />} />
        <Route path="clients"     element={<ClientsPage />} />
        <Route path="fournisseurs" element={<FournisseursPage />} />
        <Route path="devis"       element={<DevisAdminPage />} />
      </Route>

      {/* Client */}
      <Route path="/" element={<ClientLayout />}>
        <Route index              element={<Navigate to="/catalogue" replace />} />
        <Route path="catalogue"   element={<CataloguePage />} />
        <Route path="catalogue/:id" element={<ArticleDetail />} />
        <Route path="panier"      element={<ProtectedClient><PanierPage /></ProtectedClient>} />
        <Route path="mes-commandes" element={<ProtectedClient><MesCommandesPage /></ProtectedClient>} />
        <Route path="devis"       element={<ProtectedClient><DevisClientPage /></ProtectedClient>} />
        <Route path="profil"      element={<ProtectedClient><ProfilPage /></ProtectedClient>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1A1930',
            color: '#F0EEFF',
            border: '1px solid rgba(107,92,231,0.3)',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22D3A5', secondary: '#1A1930' } },
          error:   { iconTheme: { primary: '#F05B5B', secondary: '#1A1930' } },
        }}
      />
    </AuthProvider>
  );
}
