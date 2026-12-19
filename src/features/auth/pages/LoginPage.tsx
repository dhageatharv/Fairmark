import { useState, FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, UserRole } from '../context/AuthContext';
import { FairmarkLogo } from '../../../components/common/FairmarkLogo';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginSync, isDemo } = useAuth();
  const infoNotice = (location.state as { message?: string } | null)?.message;

  const [email, setEmail] = useState(isDemo ? 'alex.rivera@university.edu' : '');
  const [password, setPassword] = useState(isDemo ? 'demo-password' : '');
  const [role, setRole] = useState<UserRole>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const effectiveEmail = email.trim() || (isDemo ? (role === 'student' ? 'alex.rivera@university.edu' : 'instructor@university.edu') : '');
    if (!effectiveEmail) {
      setError('Please enter your institutional email.');
      return;
    }

    if (isDemo) {
      // Synchronous demo mode path (preserves unit test compatibility)
      const name = role === 'student' ? 'Alex Rivera' : 'Prof. Davis';
      const user = loginSync({ name, email: effectiveEmail, role });
      if (user.role === 'instructor') {
        navigate('/instructor');
      } else {
        navigate('/projects');
      }
      return;
    }

    // Live Supabase flow
    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    login({ email, password })
      .then((user) => {
        if (role === 'instructor' && user.role !== 'instructor') {
          setError(
            'Your account is registered as a student. Only accounts with authorized instructor privileges in the institutional database can access the instructor portal.'
          );
          return;
        }
        if (user.role === 'instructor') {
          navigate('/instructor');
        } else {
          navigate('/projects');
        }
      })
      .catch((err) => {
        setError(err.message || 'Authentication failed. Please verify your credentials.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  }

  return (
    <div className="min-h-screen bg-canvas text-brand-ink flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-primary-cta/30">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4">
        {/* Home Navigation */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-brand-muted hover:text-brand-ink transition-colors font-medium px-3 py-1 rounded-full hover:bg-surface-tint border border-transparent hover:border-brand-border"
          >
            &larr; Back to Home
          </Link>
        </div>

        <div className="flex justify-center pt-1">
          <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
            <FairmarkLogo className="h-16 sm:h-20 w-auto mx-auto" />
          </Link>
        </div>

        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center mb-1">
            <span className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border">
              Institutional Authentication
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-ink font-display">
            Sign In to Your Account
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted">
            Sign in with your verified university credentials.
          </p>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-5 sm:px-10 border border-brand-border shadow-card rounded-2xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {infoNotice && !error && (
              <div className="p-3 bg-surface-tint border border-brand-border rounded-xl text-xs text-brand-ink font-medium leading-relaxed">
                {infoNotice}
              </div>
            )}
            {error && (
              <div className="p-3 bg-status-danger-bg border border-status-danger-border rounded-xl text-xs text-status-danger font-medium">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-brand-ink mb-1.5">
                Institutional Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                disabled={isSubmitting}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-brand-border rounded-xl text-brand-ink placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-primary-cta/40 transition-all disabled:opacity-50"
                placeholder="name@university.edu"
                required={!isDemo}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-brand-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  disabled={isSubmitting}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2 text-xs sm:text-sm bg-white border border-brand-border rounded-xl text-brand-ink placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-primary-cta/40 transition-all disabled:opacity-50"
                  placeholder="••••••••"
                  required={!isDemo}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-brand-muted hover:text-brand-ink transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Portal selection */}
            <div>
              <label className="block text-xs font-semibold text-brand-ink mb-1.5">
                Portal Workspace
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center justify-center p-2.5 border rounded-xl cursor-pointer text-xs font-semibold transition-all ${
                    role === 'student'
                      ? 'border-brand-ink bg-primary-cta/25 text-brand-ink shadow-2xs'
                      : 'border-brand-border bg-surface-tint/60 text-brand-muted hover:bg-surface-tint hover:border-brand-border-strong'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    checked={role === 'student'}
                    onChange={() => setRole('student')}
                    className="sr-only"
                  />
                  <span>Student Role</span>
                </label>
                <label
                  className={`flex items-center justify-center p-2.5 border rounded-xl cursor-pointer text-xs font-semibold transition-all ${
                    role === 'instructor'
                      ? 'border-brand-ink bg-primary-cta/25 text-brand-ink shadow-2xs'
                      : 'border-brand-border bg-surface-tint/60 text-brand-muted hover:bg-surface-tint hover:border-brand-border-strong'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="instructor"
                    checked={role === 'instructor'}
                    onChange={() => setRole('instructor')}
                    className="sr-only"
                  />
                  <span>Instructor Role</span>
                </label>
              </div>
              {role === 'instructor' && (
                <p className="mt-2 text-[11px] text-brand-muted bg-surface-tint p-2.5 rounded-xl border border-brand-border leading-relaxed">
                  <strong>Instructor Portal:</strong> Department-provisioned instructor credentials required. Your verified role in public.profiles determines workspace authorization.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-brand-muted">
            <span>Don&apos;t have an account? </span>
            <Link to="/signup" className="text-brand-ink hover:underline font-semibold">
              Register student account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
