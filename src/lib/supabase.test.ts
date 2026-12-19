import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  isDemoMode,
  isSupabaseConfigured,
  getAppDataMode,
  getSupabaseClient,
  supabase,
} from './supabase';

describe('Supabase Client Configuration & Demo Mode Foundation', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('does not throw an unhandled error when importing the module without credentials', () => {
    // Verified implicitly by this test running after importing supabase.ts
    expect(typeof isDemoMode).toBe('function');
    expect(typeof isSupabaseConfigured).toBe('function');
    expect(typeof getAppDataMode).toBe('function');
    expect(typeof getSupabaseClient).toBe('function');
  });

  describe('isDemoMode', () => {
    it('returns false when VITE_DEMO_MODE is undefined', () => {
      expect(isDemoMode({})).toBe(false);
    });

    it('returns false when VITE_DEMO_MODE is "false"', () => {
      expect(isDemoMode({ VITE_DEMO_MODE: 'false' })).toBe(false);
    });

    it('returns false when VITE_DEMO_MODE is random string', () => {
      expect(isDemoMode({ VITE_DEMO_MODE: 'yes' })).toBe(false);
    });

    it('returns true when VITE_DEMO_MODE is explicitly "true"', () => {
      expect(isDemoMode({ VITE_DEMO_MODE: 'true' })).toBe(true);
    });
  });

  describe('isSupabaseConfigured', () => {
    it('returns false when credentials are completely missing', () => {
      expect(isSupabaseConfigured({})).toBe(false);
    });

    it('returns false when only VITE_SUPABASE_URL is provided', () => {
      expect(
        isSupabaseConfigured({
          VITE_SUPABASE_URL: 'https://test-project.supabase.co',
        })
      ).toBe(false);
    });

    it('returns false when only VITE_SUPABASE_ANON_KEY is provided', () => {
      expect(
        isSupabaseConfigured({
          VITE_SUPABASE_ANON_KEY: 'test-anon-key',
        })
      ).toBe(false);
    });

    it('returns false when credentials are empty strings or whitespace', () => {
      expect(
        isSupabaseConfigured({
          VITE_SUPABASE_URL: '   ',
          VITE_SUPABASE_ANON_KEY: '   ',
        })
      ).toBe(false);
    });

    it('returns true when both URL and anon key are provided', () => {
      expect(
        isSupabaseConfigured({
          VITE_SUPABASE_URL: 'https://test-project.supabase.co',
          VITE_SUPABASE_ANON_KEY: 'test-anon-key',
        })
      ).toBe(true);
    });
  });

  describe('getAppDataMode', () => {
    it('returns "demo" when VITE_DEMO_MODE is explicitly "true"', () => {
      expect(
        getAppDataMode({
          VITE_DEMO_MODE: 'true',
        })
      ).toBe('demo');
    });

    it('returns "demo" when VITE_DEMO_MODE is "true" even if credentials exist', () => {
      expect(
        getAppDataMode({
          VITE_DEMO_MODE: 'true',
          VITE_SUPABASE_URL: 'https://test-project.supabase.co',
          VITE_SUPABASE_ANON_KEY: 'test-anon-key',
        })
      ).toBe('demo');
    });

    it('returns "supabase" when Supabase credentials are valid and demo mode is not enabled', () => {
      expect(
        getAppDataMode({
          VITE_DEMO_MODE: 'false',
          VITE_SUPABASE_URL: 'https://test-project.supabase.co',
          VITE_SUPABASE_ANON_KEY: 'test-anon-key',
        })
      ).toBe('supabase');
    });

    it('throws a clear configuration error when credentials are missing and demo mode is not enabled', () => {
      expect(() =>
        getAppDataMode({
          VITE_DEMO_MODE: 'false',
        })
      ).toThrowError(/Missing required environment variables VITE_SUPABASE_URL/);
    });

    it('does not silently fall back to demo mode when credentials are missing', () => {
      expect(() => getAppDataMode({})).toThrowError(
        /Demo mode is never enabled implicitly when credentials are missing/
      );
    });
  });

  describe('getSupabaseClient', () => {
    it('throws a clear configuration error when credentials are missing', () => {
      expect(() => getSupabaseClient({})).toThrowError(
        /Cannot initialize Supabase client: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY/
      );
    });

    it('returns an initialized SupabaseClient when valid credentials are provided', () => {
      const client = getSupabaseClient({
        VITE_SUPABASE_URL: 'https://test-project.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'test-anon-key',
      });
      expect(client).toBeDefined();
      expect(typeof client.from).toBe('function');
      expect(typeof client.auth).toBe('object');
    });
  });

  describe('supabase proxy export', () => {
    it('throws a clear configuration error when a property is accessed without configuration', () => {
      vi.stubEnv('VITE_SUPABASE_URL', '');
      vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');

      expect(() => supabase.from('projects')).toThrowError(
        /Cannot initialize Supabase client: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY/
      );
    });

    it('allows property access without throwing when credentials are configured', () => {
      vi.stubEnv('VITE_SUPABASE_URL', 'https://mock-test-project.supabase.co');
      vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'mock-anon-key-for-test');

      expect(() => supabase.from('projects')).not.toThrow();
    });
  });
});
