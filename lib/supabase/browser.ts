"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const browserGlobal = globalThis as typeof globalThis & {
  sConnectSupabase?: SupabaseClient;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const SUPABASE_CONFIG_ERROR =
  "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the development server.";

export function hasBrowserSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getBrowserSupabase() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(SUPABASE_CONFIG_ERROR);
  }

  if (!browserGlobal.sConnectSupabase) {
    browserGlobal.sConnectSupabase = createClient(supabaseUrl, supabaseAnonKey);
  }

  return browserGlobal.sConnectSupabase;
}
