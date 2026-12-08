import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense, useState, useEffect } from 'react';
import LoadingSpinner from './components/ui/LoadingSpinner';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';
import CommandPalette from './components/CommandPalette';
import { ErrorBoundary } from './components/ErrorBoundary';

// ─── Public ──────────────────────────────────────────────────────────────────
const Landing        = lazy(() => import('./pages/public/Landing'));
const ContestList    = lazy(() => import('./pages/public/ContestList'));
const ContestDetail  = lazy(() => import('./pages/public/ContestDetail'));

// ─── Error / utility pages ───────────────────────────────────────────────────
const NotFound       = lazy(() => import('./pages/NotFound'));
const ServerError    = lazy(() => import('./pages/ServerError'));
const Unauthorized   = lazy(() => import('./pages/Unauthorized'));
const Forbidden      = lazy(() => import('./pages/Forbidden'));
const NetworkError   = lazy(() => import('./pages/NetworkError'));

// ─── Auth ─────────────────────────────────────────────────────────────────────
const Login          = lazy(() => import('./pages/auth/Login'));
const Register       = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword  = lazy(() => import('./pages/auth/ResetPassword'));

// ─── Student ──────────────────────────────────────────────────────────────────
const StudentDashboard  = lazy(() => import('./pages/student/Dashboard'));
const MyContests        = lazy(() => import('./pages/student/MyContests'));
const ContestWorkspace  = lazy(() => import('./pages/student/ContestWorkspace'));
const ProblemPage       = lazy(() => import('./pages/student/ProblemPage'));
const MySubmissions     = lazy(() => import('./pages/student/MySubmissions'));
const LeaderboardPage   = lazy(() => import('./pages/student/LeaderboardPage'));
const ProfilePage       = lazy(() => import('./pages/student/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/student/NotificationsPage'));
const CertificatesPage  = lazy(() => import('./pages/student/CertificatesPage'));
const SettingsPage      = lazy(() => import('./pages/student/Settings'));

// ─── Organizer ────────────────────────────────────────────────────────────────
const OrganizerDashboard = lazy(() => import('./pages/organizer/Dashboard'));
const CreateContest      = lazy(() => import('./pages/organizer/CreateContest'));
const EditContest        = lazy(() => import('./pages/organizer/EditContest'));
const ContestManagement  = lazy(() => import('./pages/organizer/ContestManagement'));
const ProblemBank        = lazy(() => import('./pages/organizer/ProblemBank'));
const CreateProblem      = lazy(() => import('./pages/organizer/CreateProblem'));
const EditProblem        = lazy(() => import('./pages/organizer/EditProblem'));

// ─── Admin ────────────────────────────────────────────────────────────────────
const AdminDashboard  = lazy(() => import('./pages/admin/Dashboard'));
const UserManagement  = lazy(() => import('./pages/admin/UserManagement'));
const ContestApproval = lazy(() => import('./pages/admin/ContestApproval'));
const ReportsPage     = lazy(() => import('./pages/admin/Reports'));
const AnalyticsPage   = lazy(() => import('./pages/admin/Analytics'));

function SuspenseWrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingSpinner fullPage />}>{children}</Suspense>;
}

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);

  // Ctrl+K / Cmd+K → Command Palette
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen(o => !o);
      }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  return (
    <>
      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
      <ErrorBoundary>
        <SuspenseWrap>
          <Routes>

            {/* ── Public pages (with Navbar + Footer) ── */}
            <Route element={<MainLayout />}>
              <Route path="/"         element={<Landing />} />
              <Route path="/contests" element={<ContestList />} />
              <Route path="/contests/:id" element={<ContestDetail />} />
            </Route>

            {/* ── Auth pages (split layout) ── */}
            <Route element={<AuthLayout />}>
              <Route path="/login"           element={<Login />} />
              <Route path="/register"        element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password"  element={<ResetPassword />} />
            </Route>

            {/* ── Student pages ── */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard"   element={<StudentDashboard />} />
              <Route path="/my-contests" element={<MyContests />} />
              <Route path="/contests/:id/workspace"                   element={<ContestWorkspace />} />
              <Route path="/contests/:contestId/problems/:problemId"  element={<ProblemPage />} />
              <Route path="/submissions"    element={<MySubmissions />} />
              <Route path="/leaderboard/:contestId" element={<LeaderboardPage />} />
              <Route path="/profile"        element={<ProfilePage />} />
              <Route path="/profile/:userId" element={<ProfilePage />} />
              <Route path="/notifications"  element={<NotificationsPage />} />
              <Route path="/certificates"   element={<CertificatesPage />} />
              <Route path="/settings"       element={<SettingsPage />} />
            </Route>

            {/* ── Organizer pages ── */}
            <Route element={<DashboardLayout requiredRole="ORGANIZER" />}>
              <Route path="/organizer"                       element={<OrganizerDashboard />} />
              <Route path="/organizer/contests/create"       element={<CreateContest />} />
              <Route path="/organizer/contests/:id/edit"     element={<EditContest />} />
              <Route path="/organizer/contests/:id"          element={<ContestManagement />} />
              <Route path="/organizer/problems"              element={<ProblemBank />} />
              <Route path="/organizer/problems/create"       element={<CreateProblem />} />
              <Route path="/organizer/problems/:id/edit"     element={<EditProblem />} />
            </Route>

            {/* ── Admin pages ── */}
            <Route element={<DashboardLayout requiredRole="ADMIN" />}>
              <Route path="/admin"            element={<AdminDashboard />} />
              <Route path="/admin/users"      element={<UserManagement />} />
              <Route path="/admin/contests"   element={<ContestApproval />} />
              <Route path="/admin/reports"    element={<ReportsPage />} />
              <Route path="/admin/analytics"  element={<AnalyticsPage />} />
            </Route>

            {/* ── Utility / error pages ── */}
            <Route path="/401"           element={<Unauthorized />} />
            <Route path="/403"           element={<Forbidden />} />
            <Route path="/500"           element={<ServerError />} />
            <Route path="/network-error" element={<NetworkError />} />
            <Route path="*"              element={<NotFound />} />

          </Routes>
        </SuspenseWrap>
      </ErrorBoundary>
    </>
  );
}
