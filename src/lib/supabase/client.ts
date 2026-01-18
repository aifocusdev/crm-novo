import type { Database } from 'src/types/supabase';

import { createClient } from '@supabase/supabase-js';

import { CONFIG } from 'src/global-config';

// =====================================================
// SUPABASE CLIENT - AI FOCUS COMPANY CRM
// =====================================================

if (!CONFIG.supabase.url) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
}

if (!CONFIG.supabase.key) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

// Cliente Supabase com tipos
export const supabase = createClient<Database>(CONFIG.supabase.url, CONFIG.supabase.key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  global: {
    headers: {
      'x-application-name': 'ai-focus-crm',
    },
  },
});

// Cliente para server-side (API Routes)
export function createServerClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');
  }

  return createClient<Database>(CONFIG.supabase.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// Export types
export type SupabaseClient = typeof supabase;
export type { Database };
