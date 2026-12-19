import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import { FairmarkLogo } from '../common/FairmarkLogo';

export function AppHeader() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.name || 'Alex Rivera';
  const roleText = user?.role === 'instructor' ? 'Instructor Role' : 'Student Role · CS 440';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'AR';

  function handleSignOut() {
    logout();
    navigate('/');
  }

  return (
    <header className="bg-canvas/90 backdrop-blur-md border-b border-brand-border sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="w-full sm:w-auto flex items-center gap-3">
          <Link to="/" className="hover:opacity-90 transition-opacity shrink-0">
            <FairmarkLogo className="h-10 sm:h-12 w-auto" />
          </Link>
          <span className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border">
            {user?.role === 'instructor' ? 'Instructor Workspace' : 'Student Workspace'}
          </span>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto pt-1 sm:pt-0 border-t border-brand-border/60 sm:border-0">
          <div className="text-left sm:text-right">
            <div className="text-xs sm:text-sm font-semibold text-brand-ink">{displayName}</div>
            <div className="text-[11px] sm:text-xs text-brand-muted">{roleText}</div>
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-primary-cta/25 text-brand-ink font-bold flex items-center justify-center text-xs sm:text-sm border border-brand-ink/20 shrink-0 font-mono">
            {initials}
          </div>
          <Link
            to="/profile"
            className="text-xs text-brand-ink hover:text-brand-muted font-semibold cursor-pointer ml-1 sm:ml-2 px-2.5 py-1 rounded-full hover:bg-surface-tint border border-transparent hover:border-brand-border transition-colors"
          >
            Profile
          </Link>
          <span className="text-brand-border hidden sm:inline">|</span>
          <Link
            to="/projects"
            className="text-xs text-brand-ink hover:text-brand-muted font-semibold cursor-pointer px-2.5 py-1 rounded-full hover:bg-surface-tint border border-transparent hover:border-brand-border transition-colors"
          >
            Projects
          </Link>
          {user?.role === 'instructor' && (
            <>
              <span className="text-brand-border hidden sm:inline">|</span>
              <Link
                to="/instructor"
                className="text-xs text-brand-ink hover:text-brand-muted font-semibold cursor-pointer px-2.5 py-1 rounded-full hover:bg-surface-tint border border-transparent hover:border-brand-border transition-colors"
              >
                Instructor
              </Link>
            </>
          )}
          <span className="text-brand-border hidden sm:inline">|</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-xs text-brand-muted hover:text-brand-ink underline font-medium cursor-pointer transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
