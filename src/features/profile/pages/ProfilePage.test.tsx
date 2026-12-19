import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useEffect } from 'react';
import { ProfilePage } from './ProfilePage';
import { AuthProvider, useAuth, DEFAULT_STUDENT_USER } from '../../auth/context/AuthContext';
import { isDemoMode, supabase } from '../../../lib/supabase';

vi.mock('../../../lib/supabase', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/supabase')>();
  return {
    ...actual,
    supabase: {
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
        onAuthStateChange: vi.fn().mockReturnValue({
          data: { subscription: { unsubscribe: vi.fn() } },
        }),
        signInWithPassword: vi.fn(),
        signUp: vi.fn(),
        signOut: vi.fn().mockResolvedValue({ error: null }),
      },
      from: vi.fn(),
      rpc: vi.fn(),
    },
    isDemoMode: vi.fn(),
  };
});

function TestProfileWrapper({ initialRole = 'student' }: { initialRole?: 'student' | 'instructor' }) {
  const { user, loginSync } = useAuth();
  useEffect(() => {
    if (!user) {
      if (initialRole === 'instructor') {
        loginSync({
          id: 'user-prof-davis',
          name: 'Prof. Sarah Davis',
          email: 'prof.davis@university.edu',
          role: 'instructor',
          course: 'CS 440 Lead',
        });
      } else {
        loginSync(DEFAULT_STUDENT_USER);
      }
    }
  }, [user, loginSync, initialRole]);

  if (!user) return null;
  return <ProfilePage />;
}

describe('ProfilePage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isDemoMode).mockReturnValue(true);
  });

  const renderWithProviders = (initialRole: 'student' | 'instructor' = 'student') => {
    return render(
      <MemoryRouter initialEntries={['/profile']}>
        <AuthProvider>
          <TestProfileWrapper initialRole={initialRole} />
        </AuthProvider>
      </MemoryRouter>
    );
  };

  it('renders profile heading, email, and read-only role notice for student', () => {
    renderWithProviders('student');

    expect(screen.getByRole('heading', { name: /User Account Profile/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Display \/ Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Institutional Email \(Read-Only\)/i)).toBeDisabled();
    expect(screen.getAllByText(/Student Role/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Roles are strictly immutable via client update/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete Account/i })).toBeInTheDocument();
  });

  it('renders profile for instructor account correctly', () => {
    renderWithProviders('instructor');

    expect(screen.getByRole('heading', { name: /User Account Profile/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Instructor Role/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Prof. Sarah Davis/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete Account/i })).toBeInTheDocument();
  });

  it('validates that full name cannot be submitted as blank', async () => {
    renderWithProviders();

    const nameInput = screen.getByLabelText(/Display \/ Full Name/i);
    fireEvent.change(nameInput, { target: { value: '   ' } });

    const saveButton = screen.getByRole('button', { name: /Save Profile Changes/i });
    fireEvent.click(saveButton);

    expect(await screen.findByText(/Full name is required/i)).toBeInTheDocument();
  });

  it('successfully updates display name and shows confirmation feedback', async () => {
    renderWithProviders();

    const nameInput = screen.getByLabelText(/Display \/ Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'Alexandre Rivera' } });

    const saveButton = screen.getByRole('button', { name: /Save Profile Changes/i });
    fireEvent.click(saveButton);

    expect(await screen.findByText(/Profile name successfully updated/i)).toBeInTheDocument();
  });

  describe('Account Deletion Dialog & Operations', () => {
    it('opens confirmation modal explaining permanent deletion and audit retention rules', () => {
      renderWithProviders();

      // Click delete account trigger button
      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));

      // Modal appears
      expect(screen.getByRole('heading', { name: /Confirm Permanent Account Deletion/i })).toBeInTheDocument();
      expect(
        screen.getByText(/This will permanently delete your authentication credentials/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Audit Retention Policy:/i)
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText(/Confirm Current Password/i)
      ).toBeInTheDocument();
    });

    it('cancels deletion and closes modal when clicking Cancel', () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));
      expect(screen.getByRole('heading', { name: /Confirm Permanent Account Deletion/i })).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /^Cancel$/i }));
      expect(screen.queryByRole('heading', { name: /Confirm Permanent Account Deletion/i })).not.toBeInTheDocument();
    });

    it('toggles password visibility inside the delete confirmation modal', () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));

      const passwordInput = screen.getByLabelText(/Confirm Current Password/i);
      expect(passwordInput).toHaveAttribute('type', 'password');

      fireEvent.change(passwordInput, { target: { value: 'MySecret123' } });

      const toggleBtn = screen.getByRole('button', { name: /Show password/i });
      fireEvent.click(toggleBtn);
      expect(passwordInput).toHaveAttribute('type', 'text');
      expect(passwordInput).toHaveValue('MySecret123');

      fireEvent.click(screen.getByRole('button', { name: /Hide password/i }));
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('successfully deletes account in demo mode and clears user session', async () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));

      const passwordInput = screen.getByLabelText(/Confirm Current Password/i);
      fireEvent.change(passwordInput, { target: { value: 'valid-demo-pass' } });

      const confirmBtn = screen.getByRole('button', { name: /Permanently Delete My Account/i });
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('reauthenticates and invokes delete_user_account RPC in live Supabase mode', async () => {
      vi.mocked(isDemoMode).mockReturnValue(false);

      // Setup live mocks
      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: { id: 'user-alex-rivera' } as any, session: {} as any },
        error: null,
      });
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: { success: true, message: 'Account deleted' },
        error: null,
      } as any);

      renderWithProviders();

      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));

      const passwordInput = screen.getByLabelText(/Confirm Current Password/i);
      fireEvent.change(passwordInput, { target: { value: 'CorrectPassword123' } });

      const confirmBtn = screen.getByRole('button', { name: /Permanently Delete My Account/i });
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        // Must reauthenticate through Supabase with current password before executing deletion
        expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
          email: 'alex.rivera@university.edu',
          password: 'CorrectPassword123',
        });
        // Must call the server-side RPC
        expect(supabase.rpc).toHaveBeenCalledWith('delete_user_account');
        // Must sign out
        expect(supabase.auth.signOut).toHaveBeenCalled();
      });
    });

    it('keeps user signed in and displays clear error if reauthentication fails', async () => {
      vi.mocked(isDemoMode).mockReturnValue(false);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' },
      } as any);

      renderWithProviders();

      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));

      const passwordInput = screen.getByLabelText(/Confirm Current Password/i);
      fireEvent.change(passwordInput, { target: { value: 'WrongPassword' } });

      const confirmBtn = screen.getByRole('button', { name: /Permanently Delete My Account/i });
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(
          screen.getByText(/Incorrect password\. Please verify your current credentials\./i)
        ).toBeInTheDocument();
        // Server deletion RPC must NOT be called
        expect(supabase.rpc).not.toHaveBeenCalled();
        // User must NOT be signed out
        expect(supabase.auth.signOut).not.toHaveBeenCalled();
      });
    });

    it('keeps user signed in and displays data retention error when user has active audit records', async () => {
      vi.mocked(isDemoMode).mockReturnValue(false);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: { id: 'user-alex-rivera' } as any, session: {} as any },
        error: null,
      });
      // Supabase RPC returns error because user is tied to dispute records
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: null,
        error: {
          message:
            'Data Retention Policy: Account cannot be permanently deleted because your record is tied to official academic dispute proceedings that must be preserved under institutional compliance rules.',
        },
      } as any);

      renderWithProviders();

      fireEvent.click(screen.getByRole('button', { name: /Delete Account/i }));

      const passwordInput = screen.getByLabelText(/Confirm Current Password/i);
      fireEvent.change(passwordInput, { target: { value: 'CorrectPassword123' } });

      const confirmBtn = screen.getByRole('button', { name: /Permanently Delete My Account/i });
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(
          screen.getByText(
            /Data Retention Policy: Account cannot be permanently deleted because your record is tied to official academic dispute proceedings/i
          )
        ).toBeInTheDocument();
        // User must NOT be signed out
        expect(supabase.auth.signOut).not.toHaveBeenCalled();
      });
    });
  });
});
