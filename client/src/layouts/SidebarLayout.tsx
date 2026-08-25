import { Outlet, Navigate } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';
import Navbar from '../components/Navbar';
import AppSidebar from '../components/AppSidebar';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';

interface NavItem { to: string; label: string; icon: LucideIcon; badge?: number }

interface Props {
  items: NavItem[];
  title?: string;
  requiredRole?: 'STUDENT' | 'ORGANIZER' | 'ADMIN';
}

export default function SidebarLayout({ items, title, requiredRole }: Props) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <LoadingSpinner fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole && user?.role !== requiredRole && user?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0B1120', overflow: 'hidden' }}>
      <AppSidebar items={items} title={title} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Navbar />
        <main id="main-content" style={{ flex: 1, overflowY: 'auto', padding: '2rem', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
