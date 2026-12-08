import { Outlet, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';

interface Props {
  requiredRole?: 'STUDENT' | 'ORGANIZER' | 'ADMIN';
}

export default function DashboardLayout({ requiredRole }: Props) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading)        return <LoadingSpinner fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole && user?.role !== requiredRole && user?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <Navbar />
      <main
        id="main-content"
        className="dashboard-main"
        style={{
          flex: '1 1 auto',
          width: '100%',
          maxWidth: 1400,
          margin: '0 auto',
          padding: '1.5rem 2rem 3rem',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
