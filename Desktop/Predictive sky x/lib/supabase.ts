
import { createClient } from '@supabase/supabase-js';

// Safe environment access helper to prevent "process is not defined" crashes in browser
const getEnv = (key: string, fallback: string) => {
  // Check for Vite/Modern browsers
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    // @ts-ignore
    return import.meta.env[key];
  }
  // Check for Node.js/Webpack
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return fallback;
};

// --- SUPABASE CONFIGURATION ---
// We default to empty strings. If these remain empty, the app will run in "Local Mode".
const SUPABASE_URL = getEnv('NEXT_PUBLIC_SUPABASE_URL', '');
const SUPABASE_ANON_KEY = getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');

// Helper to check if key looks like a JWT (contains 2 dots)
const isValidSupabaseKey = (key: string) => {
  return key && key.split('.').length === 3;
};

const hasValidConfig = 
  SUPABASE_URL !== '' && 
  SUPABASE_ANON_KEY !== '' && 
  !SUPABASE_URL.includes('YOUR_SUPABASE_URL');

export const isSupabaseConfigured = hasValidConfig && isValidSupabaseKey(SUPABASE_ANON_KEY);

if (!isSupabaseConfigured) {
  console.log("ℹ️ Supabase not configured. App running in Local Mode (Browser Storage).");
}

export const supabase = isSupabaseConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
