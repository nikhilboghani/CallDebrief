import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BarChart3, LogOut, Settings, UploadCloud, Users } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import CallDetailPage from './pages/CallDetailPage';
import TeamPage from './pages/TeamPage';
import SettingsPage from './pages/SettingsPage';

const ProtectedRoute = ({ children }) => {
  const { isAuthed, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!isAuthed) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold">CallDebrief</h1>
            <p className="text-xs text-slate-500">Workspace Intelligence for Sales Calls</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:block">{user?.name} ({user?.role})</span>
            <button className="btn-ghost" onClick={logout}><LogOut size={16} className="mr-1" />Logout</button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 md:grid-cols-[220px,1fr]">
        <aside className="card h-fit p-3">
          <nav className="space-y-1 text-sm">
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100" to="/dashboard"><BarChart3 size={16} />Dashboard</Link>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100" to="/upload"><UploadCloud size={16} />Upload Call</Link>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100" to="/team"><Users size={16} />Team View</Link>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100" to="/settings"><Settings size={16} />Settings</Link>
          </nav>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout><DashboardPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/upload"
        element={
          <ProtectedRoute>
            <AppLayout><UploadPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/calls/:id"
        element={
          <ProtectedRoute>
            <AppLayout><CallDetailPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/team"
        element={
          <ProtectedRoute>
            <AppLayout><TeamPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AppLayout><SettingsPage /></AppLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}