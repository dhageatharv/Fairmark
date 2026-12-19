import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { FairmarkLogo } from '../../../components/common/FairmarkLogo';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, deleteAccount, logout } = useAuth();

  const [displayName, setDisplayName] = useState(user?.name || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Permanent account deletion state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const initials = (user?.name || 'User')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmed = displayName.trim();
    if (!trimmed) {
      setErrorMessage('Full name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await updateProfile({ name: trimmed });
      setSuccessMessage('Profile name successfully updated.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteAccount(e: FormEvent) {
    e.preventDefault();
    if (!deletePassword) {
      setDeleteError('Please enter your current password to authorize deletion.');
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    try {
      await deleteAccount(deletePassword);
      setIsDeleteModalOpen(false);
      navigate('/login', {
        replace: true,
        state: { message: 'Your account has been permanently deleted.' },
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete account.';
      setDeleteError(msg);
      // User stays signed in when deletion fails
    } finally {
      setIsDeleting(false);
    }
  }

  function handleSignOut() {
    logout();
    navigate('/');
  }

  const backLink = user?.role === 'instructor' ? '/instructor' : '/projects';

  return (
    <div className="min-h-screen bg-canvas text-brand-ink flex flex-col justify-between selection:bg-primary-cta/30">
      {/* Top Header */}
      <header className="bg-canvas/90 backdrop-blur-md border-b border-brand-border sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
            >
              <FairmarkLogo className="h-10 sm:h-12 w-auto" />
            </Link>
            <span className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border hidden sm:inline">
              Account Profile
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={backLink}
              className="text-xs font-semibold text-brand-ink hover:text-brand-muted px-3 py-1 bg-surface border border-warm-border rounded-full hover:bg-canvas transition-colors shadow-2xs"
            >
              &larr; Back to {user?.role === 'instructor' ? 'Instructor Workspace' : 'Projects'}
            </Link>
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

      {/* Main Profile Form */}
      <main className="max-w-2xl mx-auto px-4 py-8 sm:py-12 flex-1 w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-ink font-display">
            User Account Profile
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted">
            Manage your personal academic identity and verified institutional enrollment details.
          </p>
        </div>

        <div className="bg-white border border-warm-border rounded-3xl p-6 sm:p-8 shadow-card space-y-6">
          {/* User Identity Summary */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 pb-6 border-b border-warm-border/60">
            <div className="w-16 h-16 rounded-full bg-primary-cta/30 text-brand-ink font-bold flex items-center justify-center text-xl border border-brand-ink/20 shrink-0 font-mono shadow-xs">
              {initials}
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-lg font-bold text-brand-ink font-display">
                {user?.name || 'Signed-in User'}
              </h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs">
                <span className="font-mono text-brand-muted">{user?.email}</span>
                <span className="px-2.5 py-0.5 rounded-full font-bold text-[11px] uppercase tracking-wide border bg-surface-tint text-brand-ink border-brand-border">
                  {user?.role === 'instructor' ? 'Instructor Role' : 'Student Role'}
                </span>
              </div>
            </div>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="p-3.5 bg-status-danger-bg border border-status-danger-border rounded-xl text-xs text-status-danger font-medium">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="p-3.5 bg-status-success-bg border border-status-success-border rounded-xl text-xs text-status-success font-medium flex items-center gap-2">
              <span>✓</span>
              <span>{successMessage}</span>
            </div>
          )}

          {/* Edit Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-bold text-brand-ink mb-1.5"
              >
                Display / Full Name <span className="text-status-danger">*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                value={displayName}
                disabled={isSubmitting}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (errorMessage) setErrorMessage('');
                  if (successMessage) setSuccessMessage('');
                }}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 text-brand-ink transition-colors disabled:opacity-50"
                placeholder="Your full name"
                required
              />
              <p className="mt-1 text-[11px] text-brand-muted">
                This name is displayed to team members on contribution claims, task assignments, and project rosters.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-bold text-brand-ink mb-1.5"
              >
                Institutional Email (Read-Only)
              </label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/60 border border-warm-border rounded-xl text-brand-muted cursor-not-allowed font-mono"
              />
              <p className="mt-1 text-[11px] text-brand-muted">
                Email addresses are bound to institutional SSO / database credentials and cannot be modified here.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-ink mb-1.5">
                Authorized Role (Read-Only)
              </label>
              <div className="p-3.5 bg-canvas/50 border border-warm-border rounded-xl text-xs text-brand-muted space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-brand-ink capitalize">
                    {user?.role} Role
                  </span>
                  <span className="text-[10px] text-brand-muted bg-surface px-2 py-0.5 rounded-full border border-warm-border font-medium">
                    Enforced by Database RLS &amp; Triggers
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Roles are strictly immutable via client update. Instructor privileges require administrative database provisioning and cannot be self-assigned.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Link
                to={backLink}
                className="px-4 py-2 text-xs font-semibold text-brand-muted hover:text-brand-ink rounded-full transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 text-xs sm:text-sm font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>

          {/* Danger Zone: Permanent Account Deletion */}
          <div className="pt-6 border-t border-brand-border/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4.5 rounded-2xl bg-status-danger-bg/40 border border-status-danger-border/60">
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-bold text-status-danger font-display">
                  Delete Account Permanently
                </h3>
                <p className="text-[11px] sm:text-xs text-brand-muted max-w-md leading-relaxed">
                  Permanently purge your account credentials, profile, project memberships, and uncontested contribution records. This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeleteError('');
                  setDeletePassword('');
                  setIsDeleteModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-status-danger hover:text-white bg-white hover:bg-status-danger border border-status-danger/40 hover:border-status-danger rounded-full transition-all shrink-0 cursor-pointer shadow-2xs active:translate-y-0.5"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Confirmation Modal for Permanent Account Deletion */}
      {isDeleteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-ink/40 backdrop-blur-xs"
        >
          <div className="bg-surface rounded-3xl shadow-popover border border-warm-border max-w-lg w-full max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-warm-border flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-status-danger font-mono">
                  Permanent Destruction
                </span>
                <h2 id="delete-dialog-title" className="text-lg sm:text-xl font-bold text-brand-ink font-display">
                  Confirm Permanent Account Deletion
                </h2>
              </div>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeletePassword('');
                  setDeleteError('');
                }}
                className="p-1.5 text-brand-muted hover:text-brand-ink rounded-lg transition-colors cursor-pointer text-lg leading-none disabled:opacity-50"
                aria-label="Close dialog"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleDeleteAccount} className="p-5 sm:p-7 space-y-4 overflow-y-auto flex-1">
              {deleteError && (
                <div className="p-3.5 bg-status-danger-bg border border-status-danger-border rounded-xl text-xs text-status-danger font-medium leading-relaxed">
                  {deleteError}
                </div>
              )}

              <div className="p-3.5 bg-status-warning-bg border border-status-warning-border rounded-xl text-xs text-status-warning space-y-1.5 leading-relaxed">
                <p className="font-bold text-brand-ink">
                  Are you absolutely certain you want to delete your account?
                </p>
                <p className="text-[11px] text-brand-muted">
                  This will permanently delete your authentication credentials, personal profile, project enrollments, and uncontested contribution claims. Once deleted, your institutional email will be freed for new registration.
                </p>
              </div>

              <div className="p-3 bg-surface-tint border border-brand-border rounded-xl text-[11px] text-brand-muted leading-relaxed">
                <strong className="text-brand-ink font-semibold">Audit Retention Policy:</strong> In accordance with academic compliance rules, accounts tied to active dispute proceedings or binding adjudication rulings cannot be purged until all dispute records are formally settled.
              </div>

              <div>
                <label
                  htmlFor="delete-confirm-password"
                  className="block text-xs font-bold text-brand-ink mb-1.5"
                >
                  Confirm Current Password <span className="text-status-danger">*</span>
                </label>
                <div className="relative">
                  <input
                    id="delete-confirm-password"
                    type={showDeletePassword ? 'text' : 'password'}
                    value={deletePassword}
                    disabled={isDeleting}
                    onChange={(e) => {
                      setDeletePassword(e.target.value);
                      if (deleteError) setDeleteError('');
                    }}
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-canvas/40 border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-status-danger/30 text-brand-ink placeholder:text-brand-muted/50 transition-colors disabled:opacity-50"
                    placeholder="Enter your current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowDeletePassword((prev) => !prev)}
                    aria-label={showDeletePassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-brand-muted hover:text-brand-ink transition-colors cursor-pointer text-xs font-medium"
                  >
                    {showDeletePassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-brand-muted">
                  We reauthenticate your credentials with Supabase before executing account deletion. Passwords are never stored or logged.
                </p>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-warm-border">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setDeletePassword('');
                    setDeleteError('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-brand-muted hover:text-brand-ink rounded-full transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDeleting}
                  className="px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-status-danger hover:bg-rose-700 active:bg-rose-800 border border-rose-900 rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting Account...' : 'Permanently Delete My Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-transparent border-t border-warm-border/60 py-6 text-center text-xs text-brand-muted">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <FairmarkLogo className="h-8 sm:h-9 w-auto" />
          <span>Account Administration</span>
        </div>
      </footer>
    </div>
  );
}
