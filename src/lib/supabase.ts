import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseEnvConfig {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_DEMO_MODE?: string;
  PROD?: boolean;
  DEV?: boolean;
  MODE?: string;
}

export type AppDataMode = 'supabase' | 'demo';

function getEffectiveEnv(customEnv?: SupabaseEnvConfig): SupabaseEnvConfig {
  return customEnv ?? (import.meta.env as unknown as SupabaseEnvConfig);
}

/**
 * Checks if the application has been explicitly configured to run in demo/mock mode.
 * Demo mode must be explicitly configured via VITE_DEMO_MODE=true.
 * It is never enabled implicitly in production.
 */
export function isDemoMode(customEnv?: SupabaseEnvConfig): boolean {
  const env = getEffectiveEnv(customEnv);
  return env.VITE_DEMO_MODE === 'true';
}

/**
 * Checks if both required public Supabase credentials are present and non-empty.
 */
export function isSupabaseConfigured(customEnv?: SupabaseEnvConfig): boolean {
  const env = getEffectiveEnv(customEnv);
  const url = env.VITE_SUPABASE_URL?.trim();
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey);
}

/**
 * Determines the active application data mode.
 * - Returns 'demo' if VITE_DEMO_MODE=true.
 * - Returns 'supabase' if Supabase credentials are validly configured.
 * - Throws a descriptive configuration error if credentials are missing and demo mode was not explicitly enabled.
 */
export function getAppDataMode(customEnv?: SupabaseEnvConfig): AppDataMode {
  if (isDemoMode(customEnv)) {
    return 'demo';
  }

  if (isSupabaseConfigured(customEnv)) {
    return 'supabase';
  }

  throw new Error(
    'Supabase configuration error: Missing required environment variables VITE_SUPABASE_URL and/or VITE_SUPABASE_ANON_KEY. ' +
    'Provide valid Supabase credentials in your environment (.env.local), or explicitly enable demo mode with VITE_DEMO_MODE=true. ' +
    'Demo mode is never enabled implicitly when credentials are missing.'
  );
}

let cachedClient: SupabaseClient | null = null;
let cachedUrl: string | null = null;
let cachedKey: string | null = null;

/**
 * Returns an initialized Supabase client using configured public credentials.
 * Throws a clear configuration error if credentials are missing, preventing silent fallbacks.
 */
export function getSupabaseClient(customEnv?: SupabaseEnvConfig): SupabaseClient {
  const env = getEffectiveEnv(customEnv);
  const url = env.VITE_SUPABASE_URL?.trim();
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    throw new Error(
      'Cannot initialize Supabase client: Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
      'Check your environment configuration or explicitly enable demo mode with VITE_DEMO_MODE=true.'
    );
  }

  // When a custom environment is passed (e.g. in tests), create a standalone client without mutating global cache
  if (customEnv) {
    return createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }

  if (!cachedClient || cachedUrl !== url || cachedKey !== anonKey) {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    cachedUrl = url;
    cachedKey = anonKey;
  }

  return cachedClient;
}

/**
 * Safe proxy to the Supabase client.
 * Importing this module does NOT throw an unhandled error when credentials are missing.
 * An error is only raised if Supabase operations are invoked when credentials have not been configured.
 */
export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getSupabaseClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
