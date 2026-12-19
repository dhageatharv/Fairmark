import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SignupPage } from './SignupPage';
import { LoginPage } from './LoginPage';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ProjectProvider } from '../../projects/context/ProjectContext';
import { AppRoutes } from '../../../routes';
import { isDemoMode } from '../../../lib/supabase';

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
        signOut: vi.fn(),
      },
      from: vi.fn(),
    },
    isDemoMode: vi.fn(),
  };
});

describe('Signup Role Selection & Authorization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('UI role toggle on SignupPage', () => {
    beforeEach(() => {
      vi.mocked(isDemoMode).mockReturnValue(true);
    });

    it('defaults to student registration and displays student details', () => {
      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <SignupPage />
          </AuthProvider>
        </MemoryRouter>
      );

      // Verify badges and heading
      expect(screen.getByText(/Student Registration/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /Register Student Account/i })).toBeInTheDocument();
      expect(screen.getByText(/Create an account to join team projects and log contributions/i)).toBeInTheDocument();

      // Radios
      const studentRadio = screen.getByRole('radio', { name: /Student Signup/i });
      const instructorRadio = screen.getByRole('radio', { name: /Instructor Signup/i });
      expect(studentRadio).toBeChecked();
      expect(instructorRadio).not.toBeChecked();

      // Submit button text
      expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
    });

    it('switches to instructor registration when clicking Instructor Signup radio', () => {
      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <SignupPage />
          </AuthProvider>
        </MemoryRouter>
      );

      const instructorRadio = screen.getByRole('radio', { name: /Instructor Signup/i });
      fireEvent.click(instructorRadio);

      expect(instructorRadio).toBeChecked();
      expect(screen.getByText(/Instructor Registration/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /Register Instructor Account/i })).toBeInTheDocument();
      expect(
        screen.getByText(/Create an authorized instructor account to oversee course evaluations/i)
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Create Instructor Account/i })).toBeInTheDocument();
    });

    it('validates required fields on signup submission', () => {
      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <SignupPage />
          </AuthProvider>
        </MemoryRouter>
      );

      // Submit empty
      fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
      expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();

      // Fill name only
      fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Jane Doe' } });
      fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));
      expect(screen.getByText(/Please enter your institutional email/i)).toBeInTheDocument();
    });
  });

  describe('Navigation after registration', () => {
    it('redirects student registration to /projects in demo mode', () => {
      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <ProjectProvider>
              <AppRoutes />
            </ProjectProvider>
          </AuthProvider>
        </MemoryRouter>
      );

      fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Alice Student' } });
      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: 'alice@university.edu' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

      // Navigates to project selection
      expect(
        screen.getByRole('heading', { name: /Select or Join a Team Project/i })
      ).toBeInTheDocument();
    });

    it('redirects instructor registration to /instructor in demo mode', () => {
      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <ProjectProvider>
              <AppRoutes />
            </ProjectProvider>
          </AuthProvider>
        </MemoryRouter>
      );

      // Select instructor role
      fireEvent.click(screen.getByRole('radio', { name: /Instructor Signup/i }));
      fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Dr. Wallace' } });
      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: 'dr.wallace@university.edu' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Create Instructor Account/i }));

      // Navigates to instructor workspace
      expect(screen.getByText(/Instructor Role · Adjudicator/i)).toBeInTheDocument();
      expect(screen.getByText(/Active Evaluation Project/i)).toBeInTheDocument();
    });

    it('sends student role and signup_role to Supabase signUp in live mode', async () => {
      vi.mocked(isDemoMode).mockReturnValue(false);
      const { supabase } = await import('../../../lib/supabase');

      vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
        data: {
          user: { id: 'live-student-1', email: 'live.student@university.edu' },
          session: { access_token: 'valid' } as any,
        },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: 'live-student-1',
                name: 'Live Student',
                email: 'live.student@university.edu',
                role: 'student',
                course: 'CS 440',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <SignupPage />
          </AuthProvider>
        </MemoryRouter>
      );

      fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Live Student' } });
      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: 'live.student@university.edu' },
      });
      fireEvent.change(screen.getByLabelText(/^Password/i), {
        target: { value: 'securepassword123' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

      await waitFor(() => {
        expect(supabase.auth.signUp).toHaveBeenCalledWith({
          email: 'live.student@university.edu',
          password: 'securepassword123',
          options: {
            data: {
              name: 'Live Student',
              role: 'student',
              signup_role: 'student',
              course: 'CS 440',
            },
          },
        });
      });
    });

    it('sends instructor role and signup_role to Supabase signUp in live mode', async () => {
      vi.mocked(isDemoMode).mockReturnValue(false);
      const { supabase } = await import('../../../lib/supabase');

      vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
        data: {
          user: { id: 'live-instructor-1', email: 'prof.adams@university.edu' },
          session: { access_token: 'valid' } as any,
        },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: 'live-instructor-1',
                name: 'Prof. Adams',
                email: 'prof.adams@university.edu',
                role: 'instructor',
                course: 'CS 440 Lead',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      render(
        <MemoryRouter initialEntries={['/signup']}>
          <AuthProvider>
            <SignupPage />
          </AuthProvider>
        </MemoryRouter>
      );

      fireEvent.click(screen.getByRole('radio', { name: /Instructor Signup/i }));
      fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Prof. Adams' } });
      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: 'prof.adams@university.edu' },
      });
      fireEvent.change(screen.getByLabelText(/^Password/i), {
        target: { value: 'instructorPass123' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Create Instructor Account/i }));

      await waitFor(() => {
        expect(supabase.auth.signUp).toHaveBeenCalledWith({
          email: 'prof.adams@university.edu',
          password: 'instructorPass123',
          options: {
            data: {
              name: 'Prof. Adams',
              role: 'instructor',
              signup_role: 'instructor',
              course: 'CS 440 Lead',
            },
          },
        });
      });
    });
  });

  describe('Route protection and unauthorized access enforcement', () => {
    function StudentLoginHelper() {
      const { loginSync } = useAuth();
      return (
        <button
          onClick={() =>
            loginSync({
              name: 'Student Unauthorized',
              email: 'student.unauth@university.edu',
              role: 'student',
            })
          }
        >
          Login Student
        </button>
      );
    }

    it('redirects students attempting to access /instructor back to /projects', async () => {
      render(
        <MemoryRouter initialEntries={['/instructor']}>
          <AuthProvider>
            <ProjectProvider>
              <StudentLoginHelper />
              <AppRoutes />
            </ProjectProvider>
          </AuthProvider>
        </MemoryRouter>
      );

      // Log in as student
      fireEvent.click(screen.getByRole('button', { name: /Login Student/i }));

      // Should be redirected away from instructor workspace to projects
      expect(screen.getByRole('heading', { name: /Select or Join a Team Project/i })).toBeInTheDocument();
    });

    it('blocks student credentials when attempting to log in via Instructor portal in live mode', async () => {
      vi.mocked(isDemoMode).mockReturnValue(false);
      const { supabase } = await import('../../../lib/supabase');

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: {
          user: { id: 'mock-student-id', email: 'regular.student@university.edu' },
          session: {} as any,
        },
        error: null,
      } as any);

      const mockSelect = vi.fn().mockReturnThis();
      const mockEq = vi.fn().mockReturnThis();
      const mockSingle = vi.fn().mockResolvedValueOnce({
        data: {
          id: 'mock-student-id',
          name: 'Regular Student',
          email: 'regular.student@university.edu',
          role: 'student', // Database says role is student
          course: 'CS 440',
        },
        error: null,
      });

      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
        eq: mockEq,
        single: mockSingle,
      } as any);

      render(
        <MemoryRouter initialEntries={['/login']}>
          <AuthProvider>
            <LoginPage />
          </AuthProvider>
        </MemoryRouter>
      );

      // Select instructor role on login form
      fireEvent.click(screen.getByRole('radio', { name: /Instructor Role/i }));

      // Fill in credentials
      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: 'regular.student@university.edu' },
      });
      fireEvent.change(screen.getByLabelText(/^Password/i), {
        target: { value: 'studentpassword' },
      });

      // Submit
      fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

      await waitFor(() => {
        expect(
          screen.getByText(
            /Your account is registered as a student. Only accounts with authorized instructor privileges in the institutional database can access the instructor portal./i
          )
        ).toBeInTheDocument();
      });
    });
  });
});
