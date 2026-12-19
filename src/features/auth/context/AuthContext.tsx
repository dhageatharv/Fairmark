import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isDemoMode } from '../../../lib/supabase';
import type { Database } from '../../../types/database.types';

export type UserRole = 'student' | 'instructor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  course?: string;
}

export interface LoginCredentials {
  id?: string;
  name?: string;
  email: string;
  password?: string;
  role?: UserRole;
  course?: string;
}

export interface SignUpCredentials {
  name: string;
  email: string;
  password?: string;
  role?: UserRole;
  course?: string;
}

export interface SignUpResult {
  user: User | null;
  confirmationRequired: boolean;
  message?: string;
}

export interface ProfileUpdateData {
  name: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDemo: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  loginSync: (credentials: LoginCredentials) => User;
  signUp: (credentials: SignUpCredentials) => Promise<SignUpResult>;
  updateProfile: (data: ProfileUpdateData) => Promise<User>;
  deleteAccount: (password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const DEFAULT_STUDENT_USER: User = {
  id: 'user-alex-rivera',
  name: 'Alex Rivera',
  email: 'alex.rivera@university.edu',
  role: 'student',
  course: 'CS 440',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function createMockUser(credentials: LoginCredentials): User {
  const role: UserRole = credentials.role || 'student';
  const name: string = credentials.name?.trim() || (role === 'student' ? 'Alex Rivera' : 'Prof. Davis');
  const email: string = credentials.email.trim() || 'demo.user@university.edu';

  let id = credentials.id;
  if (!id) {
    if (email.toLowerCase().includes('alex.rivera') || name === 'Alex Rivera') {
      id = 'user-alex-rivera';
    } else {
      id = `user-${email.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    }
  }

  return {
    id,
    name,
    email,
    role,
    course: credentials.course || (role === 'student' ? 'CS 440' : 'CS 440 Lead'),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!isDemoMode());
  const isDemo = isDemoMode();

  // Helper to fetch user profile from Supabase profiles table
  async function fetchUserProfile(userId: string): Promise<User> {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, name, email, role, course')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      throw new Error(
        `Unable to load user profile: ${error?.message || 'Profile not found in database'}. ` +
        'Please verify database trigger execution or contact support.'
      );
    }

    const row = profile as Database['public']['Tables']['profiles']['Row'];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role as UserRole,
      course: row.course || undefined,
    };
  }

  // Supabase Auth session listener and initial restoration
  useEffect(() => {
    if (isDemoMode()) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    // 1. Initial session check
    supabase.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (!isMounted) return;
        if (error) {
          console.error('Failed to get Supabase session:', error);
          setIsLoading(false);
          return;
        }

        if (session?.user) {
          fetchUserProfile(session.user.id)
            .then((loadedUser) => {
              if (isMounted) setUser(loadedUser);
            })
            .catch((err) => {
              console.error('Session profile load error:', err);
              if (isMounted) setUser(null);
            })
            .finally(() => {
              if (isMounted) setIsLoading(false);
            });
        } else {
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Supabase getSession exception:', err);
        if (isMounted) setIsLoading(false);
      });

    // 2. Auth state subscription
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;

      if (event === 'SIGNED_OUT' || !session?.user) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        try {
          const loadedUser = await fetchUserProfile(session.user.id);
          if (isMounted) setUser(loadedUser);
        } catch (err) {
          console.error('Failed to update profile on auth state change:', err);
        } finally {
          if (isMounted) setIsLoading(false);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Synchronous login for demo mode (preserves synchronous unit tests)
  function loginSync(credentials: LoginCredentials): User {
    const newUser = createMockUser(credentials);
    setUser(newUser);
    return newUser;
  }

  // Dual-mode async login
  async function login(credentials: LoginCredentials): Promise<User> {
    if (isDemoMode()) {
      return loginSync(credentials);
    }

    if (!credentials.email?.trim()) {
      throw new Error('Email address is required.');
    }
    if (!credentials.password) {
      throw new Error('Password is required for institutional authentication.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Authentication failed. Please verify your credentials.');
    }

    const loadedUser = await fetchUserProfile(data.user.id);
    setUser(loadedUser);
    return loadedUser;
  }

  // Dual-mode async signUp
  async function signUp(credentials: SignUpCredentials): Promise<SignUpResult> {
    if (isDemoMode()) {
      const newUser = loginSync(credentials);
      return { user: newUser, confirmationRequired: false };
    }

    if (!credentials.name?.trim()) {
      throw new Error('Full name is required.');
    }
    if (!credentials.email?.trim()) {
      throw new Error('Email address is required.');
    }
    if (!credentials.password || credentials.password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const requestedRole: UserRole = credentials.role === 'instructor' ? 'instructor' : 'student';
    const defaultCourse = requestedRole === 'instructor' ? 'CS 440 Lead' : 'CS 440';

    const { data, error } = await supabase.auth.signUp({
      email: credentials.email.trim(),
      password: credentials.password,
      options: {
        data: {
          name: credentials.name.trim(),
          role: requestedRole,
          signup_role: requestedRole,
          course: credentials.course?.trim() || defaultCourse,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error('Registration failed. No user record was returned.');
    }

    // If email confirmation is required by Supabase, session will be null
    if (!data.session) {
      return {
        user: null,
        confirmationRequired: true,
        message: 'Account created! Please check your institutional email to confirm your account before signing in.',
      };
    }

    // Session exists immediately (e.g. email confirmations disabled)
    try {
      const loadedUser = await fetchUserProfile(data.user.id);
      setUser(loadedUser);
      return { user: loadedUser, confirmationRequired: false };
    } catch {
      // Fallback: trigger might execute shortly, populate baseline User
      const fallbackUser: User = {
        id: data.user.id,
        name: credentials.name.trim(),
        email: data.user.email || credentials.email.trim(),
        role: requestedRole,
        course: credentials.course || defaultCourse,
      };
      setUser(fallbackUser);
      return { user: fallbackUser, confirmationRequired: false };
    }
  }

  // Dual-mode async updateProfile
  async function updateProfile(data: ProfileUpdateData): Promise<User> {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error('Full name cannot be blank.');
    }

    if (!user) {
      throw new Error('No user is currently signed in.');
    }

    if (isDemoMode()) {
      const updatedUser: User = {
        ...user,
        name: trimmedName,
      };
      setUser(updatedUser);
      return updatedUser;
    }

    const { data: updated, error } = await supabase
      .from('profiles')
      .update({ name: trimmedName })
      .eq('id', user.id)
      .select()
      .single();

    if (error || !updated) {
      throw new Error(error?.message || 'Failed to update user profile.');
    }

    const updatedUser: User = {
      ...user,
      name: updated.name,
      course: updated.course || user.course,
    };
    setUser(updatedUser);
    return updatedUser;
  }

  // Dual-mode account deletion with password reauthentication and RPC execution
  async function deleteAccount(password: string): Promise<void> {
    if (!user) {
      throw new Error('Authentication required: You must be signed in to delete your account.');
    }

    if (!password || !password.trim()) {
      throw new Error('Current password is required to confirm account deletion.');
    }

    if (isDemoMode()) {
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }
      setUser(null);
      return;
    }

    // Live mode: 1. Reauthenticate through Supabase with current password
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password,
    });

    if (authError) {
      throw new Error('Incorrect password. Please verify your current credentials.');
    }

    // 2. Call server-side deletion RPC
    const { data, error: rpcError } = await supabase.rpc('delete_user_account');

    if (rpcError) {
      if (
        rpcError.message?.includes('schema cache') ||
        rpcError.message?.includes('delete_user_account') ||
        (rpcError as any).code === 'PGRST202'
      ) {
        throw new Error(
          'Database setup required: The delete_user_account function was not found in the Supabase schema cache. Please apply the migration in Supabase SQL Editor and run: NOTIFY pgrst, \'reload schema\';'
        );
      }
      throw new Error(rpcError.message || 'Unable to delete account. Please try again.');
    }

    if (!data || typeof data !== 'object' || !(data as any).success) {
      const errorMsg =
        (data && typeof data === 'object' && 'error' in data && (data as any).error) ||
        'Unable to delete account.';
      throw new Error(errorMsg);
    }

    // 3. Clear session and local state
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore signout errors after deletion
    } finally {
      setUser(null);
    }
  }

  // Dual-mode async logout
  async function logout(): Promise<void> {
    if (isDemoMode()) {
      setUser(null);
      return;
    }

    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Error during Supabase signOut:', err);
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isDemo,
        login,
        loginSync,
        signUp,
        updateProfile,
        deleteAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
