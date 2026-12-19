import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './features/landing/pages/LandingPage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { SignupPage } from './features/auth/pages/SignupPage';
import { ProjectSelectionPage } from './features/projects/pages/ProjectSelectionPage';
import { AppHeader } from './components/layout/AppHeader';
import { StudentDashboard } from './features/projects/pages/StudentDashboard';
import { InstructorWorkspacePage } from './features/instructor/pages/InstructorWorkspacePage';
import { ProfilePage } from './features/profile/pages/ProfilePage';
import { useAuth } from './features/auth/context/AuthContext';

function DashboardView() {
  return (
    <div className="min-h-screen bg-canvas text-brand-ink">
      <AppHeader />
      <StudentDashboard />
    </div>
  );
}

function ProfileRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas text-brand-ink flex items-center justify-center p-6 text-xs text-brand-muted">
        Loading user profile...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <ProfilePage />;
}

function InstructorRoute() {
  const { user } = useAuth();
  if (!user || user.role !== 'instructor') {
    return <Navigate to="/projects" replace />;
  }
  return <InstructorWorkspacePage />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/projects" element={<ProjectSelectionPage />} />
      <Route path="/dashboard" element={<DashboardView />} />
      <Route path="/profile" element={<ProfileRoute />} />
      <Route path="/instructor" element={<InstructorRoute />} />
      <Route path="/instructor-placeholder" element={<Navigate to="/instructor" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
