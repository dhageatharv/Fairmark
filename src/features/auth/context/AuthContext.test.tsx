import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ReactNode } from 'react';
import { AuthProvider, useAuth, DEFAULT_STUDENT_USER } from './AuthContext';
import { supabase } from '../../../lib/supabase';

vi.mock('../../../lib/supabase', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../lib/supabase')>();
  return {
    ...actual,
    supabase: {
      auth: {
        getSession: vi.fn(),
        onAuthStateChange: vi.fn(),
        signInWithPassword: vi.fn(),
        signUp: vi.fn(),
        signOut: vi.fn(),
      },
      from: vi.fn(),
      rpc: vi.fn(),
    },
    isDemoMode: vi.fn(),
  };
});

import { isDemoMode } from '../../../lib/supabase';

describe('AuthContext - Demo Mode (VITE_DEMO_MODE=true)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isDemoMode).mockReturnValue(true);
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  it('initializes with unauthenticated user in demo mode without calling Supabase', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isDemo).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(supabase.auth.getSession).not.toHaveBeenCalled();
    expect(supabase.auth.onAuthStateChange).not.toHaveBeenCalled();
  });

  it('performs synchronous mock login in demo mode', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      const user = result.current.loginSync({
        name: 'Jordan Lee',
        email: 'jordan.lee@university.edu',
        role: 'student',
      });
      expect(user.name).toBe('Jordan Lee');
      expect(user.role).toBe('student');
    });

    expect(result.current.user?.name).toBe('Jordan Lee');
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('supports logging in with DEFAULT_STUDENT_USER', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.loginSync(DEFAULT_STUDENT_USER);
    });

    expect(result.current.user?.id).toBe('user-alex-rivera');
    expect(result.current.user?.name).toBe('Alex Rivera');
    expect(result.current.user?.role).toBe('student');
  });

  it('logs out and clears user state', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.loginSync(DEFAULT_STUDENT_USER);
    });
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
  });

  it('updates display name in demo mode without network calls', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.loginSync(DEFAULT_STUDENT_USER);
    });

    await act(async () => {
      const updated = await result.current.updateProfile({ name: 'Alex Updated' });
      expect(updated.name).toBe('Alex Updated');
    });

    expect(result.current.user?.name).toBe('Alex Updated');
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it('performs synchronous student signup in demo mode', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let signUpResult: any;
    await act(async () => {
      signUpResult = await result.current.signUp({
        name: 'Jordan Lee',
        email: 'jordan.lee@university.edu',
        password: 'password123',
        role: 'student',
      });
    });

    expect(signUpResult.user?.role).toBe('student');
    expect(signUpResult.user?.name).toBe('Jordan Lee');
    expect(signUpResult.confirmationRequired).toBe(false);
    expect(result.current.user?.role).toBe('student');
  });

  it('performs synchronous instructor signup in demo mode', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let signUpResult: any;
    await act(async () => {
      signUpResult = await result.current.signUp({
        name: 'Prof. Miller',
        email: 'prof.miller@university.edu',
        password: 'password123',
        role: 'instructor',
      });
    });

    expect(signUpResult.user?.role).toBe('instructor');
    expect(signUpResult.user?.name).toBe('Prof. Miller');
    expect(signUpResult.confirmationRequired).toBe(false);
    expect(result.current.user?.role).toBe('instructor');
  });
});

describe('AuthContext - Supabase Mode (Live / Non-Demo)', () => {
  const mockUnsubscribe = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isDemoMode).mockReturnValue(false);

    vi.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: null },
      error: null,
    } as any);

    vi.mocked(supabase.auth.onAuthStateChange).mockReturnValue({
      data: {
        subscription: {
          unsubscribe: mockUnsubscribe,
        },
      },
    } as any);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  it('subscribes to onAuthStateChange and unhooks on unmount', () => {
    const { unmount } = renderHook(() => useAuth(), { wrapper });

    expect(supabase.auth.onAuthStateChange).toHaveBeenCalledTimes(1);

    unmount();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it('restores active session on mount by fetching user profile', async () => {
    const mockUserId = '11111111-1111-1111-1111-111111111111';
    vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
      data: {
        session: {
          user: { id: mockUserId, email: 'alex.rivera@university.edu' },
        },
      },
      error: null,
    } as any);

    const mockSelect = vi.fn().mockReturnThis();
    const mockEq = vi.fn().mockReturnThis();
    const mockSingle = vi.fn().mockResolvedValueOnce({
      data: {
        id: mockUserId,
        name: 'Alex Rivera',
        email: 'alex.rivera@university.edu',
        role: 'student',
        course: 'CS 440',
      },
      error: null,
    });

    vi.mocked(supabase.from).mockReturnValue({
      select: mockSelect,
      eq: mockEq,
      single: mockSingle,
    } as any);

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await Promise.resolve(); // Flush getSession
    });

    expect(result.current.user?.id).toBe(mockUserId);
    expect(result.current.user?.name).toBe('Alex Rivera');
    expect(result.current.user?.role).toBe('student');
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('performs live login with password and loads user profile', async () => {
    const mockUserId = '22222222-2222-2222-2222-222222222222';
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
      data: {
        user: { id: mockUserId, email: 'prof.davis@university.edu' },
        session: {} as any,
      },
      error: null,
    } as any);

    const mockSelect = vi.fn().mockReturnThis();
    const mockEq = vi.fn().mockReturnThis();
    const mockSingle = vi.fn().mockResolvedValueOnce({
      data: {
        id: mockUserId,
        name: 'Prof. Davis',
        email: 'prof.davis@university.edu',
        role: 'instructor',
        course: 'CS 440 Lead',
      },
      error: null,
    });

    vi.mocked(supabase.from).mockReturnValue({
      select: mockSelect,
      eq: mockEq,
      single: mockSingle,
    } as any);

    const { result } = renderHook(() => useAuth(), { wrapper });

    let loggedUser: any;
    await act(async () => {
      loggedUser = await result.current.login({
        email: 'prof.davis@university.edu',
        password: 'secure-password',
      });
    });

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'prof.davis@university.edu',
      password: 'secure-password',
    });
    expect(loggedUser.role).toBe('instructor');
    expect(result.current.user?.role).toBe('instructor');
  });

  it('throws an error on invalid credentials in live mode', async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    } as any);

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await expect(
        result.current.login({
          email: 'wrong@university.edu',
          password: 'bad-password',
        })
      ).rejects.toThrow('Invalid login credentials');
    });

    expect(result.current.user).toBeNull();
  });

  it('handles signup with email confirmation requirement', async () => {
    const mockUserId = '33333333-3333-3333-3333-333333333333';
    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: {
        user: { id: mockUserId, email: 'new.student@university.edu' },
        session: null, // Email confirmation required
      },
      error: null,
    } as any);

    const { result } = renderHook(() => useAuth(), { wrapper });

    let signUpResult: any;
    await act(async () => {
      signUpResult = await result.current.signUp({
        name: 'New Student',
        email: 'new.student@university.edu',
        password: 'password123',
      });
    });

    expect(signUpResult.confirmationRequired).toBe(true);
    expect(signUpResult.user).toBeNull();
    expect(result.current.user).toBeNull(); // Not logged in until confirmed
  });

  it('passes student role and course metadata to Supabase signUp', async () => {
    const mockUserId = '55555555-5555-5555-5555-555555555555';
    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: {
        user: { id: mockUserId, email: 'student.signup@university.edu' },
        session: { access_token: 'tok' } as any,
      },
      error: null,
    } as any);

    const mockSelect = vi.fn().mockReturnThis();
    const mockEq = vi.fn().mockReturnThis();
    const mockSingle = vi.fn().mockResolvedValueOnce({
      data: {
        id: mockUserId,
        name: 'Student User',
        email: 'student.signup@university.edu',
        role: 'student',
        course: 'CS 440',
      },
      error: null,
    });
    vi.mocked(supabase.from).mockReturnValue({
      select: mockSelect,
      eq: mockEq,
      single: mockSingle,
    } as any);

    const { result } = renderHook(() => useAuth(), { wrapper });

    let signUpResult: any;
    await act(async () => {
      signUpResult = await result.current.signUp({
        name: 'Student User',
        email: 'student.signup@university.edu',
        password: 'password123',
        role: 'student',
      });
    });

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'student.signup@university.edu',
      password: 'password123',
      options: {
        data: {
          name: 'Student User',
          role: 'student',
          signup_role: 'student',
          course: 'CS 440',
        },
      },
    });
    expect(signUpResult.user?.role).toBe('student');
    expect(result.current.user?.role).toBe('student');
  });

  it('passes instructor role and lead course metadata to Supabase signUp', async () => {
    const mockUserId = '66666666-6666-6666-6666-666666666666';
    vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({
      data: {
        user: { id: mockUserId, email: 'prof.smith@university.edu' },
        session: { access_token: 'tok' } as any,
      },
      error: null,
    } as any);

    const mockSelect = vi.fn().mockReturnThis();
    const mockEq = vi.fn().mockReturnThis();
    const mockSingle = vi.fn().mockResolvedValueOnce({
      data: {
        id: mockUserId,
        name: 'Prof. Smith',
        email: 'prof.smith@university.edu',
        role: 'instructor',
        course: 'CS 440 Lead',
      },
      error: null,
    });
    vi.mocked(supabase.from).mockReturnValue({
      select: mockSelect,
      eq: mockEq,
      single: mockSingle,
    } as any);

    const { result } = renderHook(() => useAuth(), { wrapper });

    let signUpResult: any;
    await act(async () => {
      signUpResult = await result.current.signUp({
        name: 'Prof. Smith',
        email: 'prof.smith@university.edu',
        password: 'password123',
        role: 'instructor',
      });
    });

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'prof.smith@university.edu',
      password: 'password123',
      options: {
        data: {
          name: 'Prof. Smith',
          role: 'instructor',
          signup_role: 'instructor',
          course: 'CS 440 Lead',
        },
      },
    });
    expect(signUpResult.user?.role).toBe('instructor');
    expect(result.current.user?.role).toBe('instructor');
  });

  it('invokes supabase.auth.signOut on logout in live mode', async () => {
    vi.mocked(supabase.auth.signOut).mockResolvedValueOnce({ error: null });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.logout();
    });

    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
    expect(result.current.user).toBeNull();
  });

  describe('updateProfile', () => {
    it('updates user display name in live Supabase mode', async () => {
      const mockUser = {
        id: '44444444-4444-4444-4444-444444444444',
        email: 'alex@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Alex Rivera',
                email: 'alex@university.edu',
                role: 'student',
                course: 'CS 440',
              },
              error: null,
            }),
          }),
        }),
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: {
                  id: mockUser.id,
                  name: 'Alexandre Rivera',
                  email: 'alex@university.edu',
                  role: 'student',
                  course: 'CS 440',
                },
                error: null,
              }),
            }),
          }),
        }),
      });
      vi.mocked(supabase.from).mockImplementation(mockFrom as any);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        // Wait for initial session restore
      });

      expect(result.current.user?.name).toBe('Alex Rivera');

      await act(async () => {
        const updated = await result.current.updateProfile({ name: 'Alexandre Rivera' });
        expect(updated.name).toBe('Alexandre Rivera');
      });

      expect(result.current.user?.name).toBe('Alexandre Rivera');
      expect(mockFrom).toHaveBeenCalledWith('profiles');
    });

    it('prevents role escalation and never includes role in profile update payload', async () => {
      const mockUser = {
        id: '99999999-9999-9999-9999-999999999999',
        email: 'student.secure@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      const mockUpdate = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Secure Student',
                email: 'student.secure@university.edu',
                role: 'student',
                course: 'CS 440',
              },
              error: null,
            }),
          }),
        }),
      });

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Original Student',
                email: 'student.secure@university.edu',
                role: 'student',
                course: 'CS 440',
              },
              error: null,
            }),
          }),
        }),
        update: mockUpdate,
      } as any);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      expect(result.current.user?.role).toBe('student');

      await act(async () => {
        await result.current.updateProfile({ name: 'Secure Student' });
      });

      // Verify that the update payload ONLY sent 'name' and never touched 'role'
      expect(mockUpdate).toHaveBeenCalledWith({ name: 'Secure Student' });
      expect(result.current.user?.role).toBe('student');
    });

    it('rejects blank display name update', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await expect(
          result.current.updateProfile({ name: '   ' })
        ).rejects.toThrow('Full name cannot be blank.');
      });
    });
  });

  describe('deleteAccount', () => {
    it('throws when user is not authenticated', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await expect(
          result.current.deleteAccount('password123')
        ).rejects.toThrow('Authentication required');
      });
    });

    it('requires password to confirm account deletion', async () => {
      const mockUser = {
        id: '77777777-7777-7777-7777-777777777777',
        email: 'alex@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Alex Rivera',
                email: 'alex@university.edu',
                role: 'student',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      await act(async () => {
        await expect(
          result.current.deleteAccount('   ')
        ).rejects.toThrow('Current password is required');
      });
    });

    it('reauthenticates with password before invoking delete_user_account RPC in live mode', async () => {
      const mockUser = {
        id: '88888888-8888-8888-8888-888888888888',
        email: 'alex@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Alex Rivera',
                email: 'alex@university.edu',
                role: 'student',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: mockUser, session: {} as any },
        error: null,
      } as any);

      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: { success: true, message: 'User account and associated personal data have been permanently deleted.' },
        error: null,
      } as any);

      vi.mocked(supabase.auth.signOut).mockResolvedValueOnce({ error: null });

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      expect(result.current.user).not.toBeNull();

      await act(async () => {
        await result.current.deleteAccount('MyPassword123');
      });

      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'alex@university.edu',
        password: 'MyPassword123',
      });
      expect(supabase.rpc).toHaveBeenCalledWith('delete_user_account');
      expect(supabase.auth.signOut).toHaveBeenCalled();
      expect(result.current.user).toBeNull();
    });

    it('does not invoke RPC or sign out if reauthentication fails with wrong password', async () => {
      const mockUser = {
        id: '99999999-9999-9999-9999-999999999999',
        email: 'alex@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Alex Rivera',
                email: 'alex@university.edu',
                role: 'student',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: 'Invalid login credentials' },
      } as any);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      await act(async () => {
        await expect(
          result.current.deleteAccount('WrongPassword')
        ).rejects.toThrow('Incorrect password. Please verify your current credentials.');
      });

      expect(supabase.rpc).not.toHaveBeenCalled();
      expect(supabase.auth.signOut).not.toHaveBeenCalled();
      expect(result.current.user).not.toBeNull(); // Still signed in!
    });

    it('provides clear actionable guidance when delete_user_account is not found in schema cache', async () => {
      const mockUser = {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        email: 'alex@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Alex Rivera',
                email: 'alex@university.edu',
                role: 'student',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: mockUser, session: {} as any },
        error: null,
      } as any);

      // PostgREST PGRST202 error: schema cache lookup failed
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: null,
        error: {
          code: 'PGRST202',
          message: 'Could not find the function public.delete_user_account without parameters in the schema cache',
        },
      } as any);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      await act(async () => {
        await expect(
          result.current.deleteAccount('MyPassword123')
        ).rejects.toThrow(/Database setup required: The delete_user_account function was not found in the Supabase schema cache/i);
      });

      expect(supabase.auth.signOut).not.toHaveBeenCalled();
      expect(result.current.user).not.toBeNull(); // User remains signed in
    });

    it('throws compliance error when server-side RPC returns success: false due to active audit records', async () => {
      const mockUser = {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        email: 'prof.smith@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Prof. Smith',
                email: 'prof.smith@university.edu',
                role: 'instructor',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: mockUser, session: {} as any },
        error: null,
      } as any);

      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: {
          success: false,
          error: 'Data Retention Policy: Account cannot be permanently deleted because you have recorded formal instructor adjudication decisions that are permanent legal audit artifacts under institutional compliance rules.',
        },
        error: null,
      } as any);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      await act(async () => {
        await expect(
          result.current.deleteAccount('InstructorPass123')
        ).rejects.toThrow(/Data Retention Policy: Account cannot be permanently deleted/i);
      });

      expect(supabase.auth.signOut).not.toHaveBeenCalled();
      expect(result.current.user).not.toBeNull(); // User remains signed in
    });

    it('rejects and preserves authentication when RPC returns malformed or non-success payload', async () => {
      const mockUser = {
        id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        email: 'alex@university.edu',
      };
      vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
        data: { session: { user: mockUser } },
        error: null,
      } as any);

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: mockUser.id,
                name: 'Alex Rivera',
                email: 'alex@university.edu',
                role: 'student',
              },
              error: null,
            }),
          }),
        }),
      } as any);

      vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
        data: { user: mockUser, session: {} as any },
        error: null,
      } as any);

      // RPC returns unexpected empty or non-true success
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: null,
        error: null,
      } as any);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      await act(async () => {
        await expect(
          result.current.deleteAccount('MyPassword123')
        ).rejects.toThrow('Unable to delete account.');
      });

      expect(supabase.auth.signOut).not.toHaveBeenCalled();
      expect(result.current.user).not.toBeNull();
    });
  });
});
